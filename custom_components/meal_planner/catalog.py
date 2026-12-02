"""Recipe catalog: other people's recipes and dish ideas, beside the user's own.

Two sources, chosen in docs/meal-discover.md:

  * **TheMealDB** — ~800 full recipes (ingredients with measures, method,
    photo) from ~60 countries. Free key "1"; 26 search-by-letter requests
    return the whole database.
  * **Wikidata** — ~2500 dishes with a country of origin from ~160 countries.
    Names, photos and a Wikipedia link, no recipe: the "ideas" that keep the
    map from being empty where TheMealDB has nothing. CC0.

The catalog is not the user's data, so it never enters the Store. Each source
is one JSON file under `config/meal_planner/catalog/`, loaded into memory at
start-up (a few thousand records search in milliseconds) and replaced whole
on refresh.

Rules this module keeps:

  * **Lazy.** Nothing is downloaded until something first asks for the
    catalog (`async_ensure`, called by the panel's search). A user who never
    opens "Odkrywaj" never talks to either site.
  * **All or nothing.** A refresh either fetches a source completely and swaps
    the file, or keeps the old one. A failed letter fails the whole TheMealDB
    run, so a flaky network can't shrink the catalog.
  * **Polite.** One refresh at a time, a gap between TheMealDB requests, a
    descriptive User-Agent for Wikimedia, and a 6 h back-off after a failure.

The data shapes and the search live in `catalog_index.py`, which has no HA
imports so it can be tested against real downloads on its own.

`async_adopt` copies a catalog recipe into the user's own recipes — the only
way one can be planned, because the plan and the shopping export work on
`recipe_id` and categorized ingredient lines. The copy remembers its catalog
`ref` in `Recipe.origin`, so adopting the same dish again reuses it.

With an `ai_task` entity (catalog_ai.py) the catalog also gets Polish titles and
time estimates — translated in the background, 100 dishes per call, kept in
`i18n.json` and laid over the records at indexing — and can suggest dishes for a
sentence ("Na co masz ochotę?") or write a recipe for a Wikidata idea.
"""

from __future__ import annotations

import asyncio
import dataclasses
import json
import logging
import os
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any
from urllib.parse import urlparse

from aiohttp import ClientError, ClientTimeout

from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .catalog_ai import (
    SUGGEST_MAX,
    TRANSLATE_BATCH,
    async_idea_recipe,
    async_suggest,
    async_translate_recipe,
    async_translate_titles,
    is_rate_limited,
)
from .catalog_index import (
    SOURCE_MEALDB,
    SOURCE_MINE,
    SOURCE_WIKIDATA,
    WIKIDATA_DISH_QUERY,
    haystack,
    keyword_rank,
    mine_record,
    normalize_mealdb_all,
    normalize_wikidata_all,
    search,
    summary,
    translated,
)
from .const import (
    CATALOG_CHECK_INTERVAL,
    CATALOG_FILE_SCHEMA,
    CATALOG_I18N_FILE,
    CATALOG_MAX_AGE,
    CATALOG_MAX_BYTES,
    CATALOG_SUBDIR,
    CATALOG_TIMEOUT,
    CATALOG_USER_AGENT,
    DOMAIN,
    MEALDB_API,
    MEALDB_LETTERS,
    MEALDB_MEAL_URL,
    MEALDB_REQUEST_GAP,
    MEALDB_SERVINGS,
    SIGNAL_CATALOG_UPDATE,
    SUGGEST_MAX_CANDIDATES,
    TRANSLATE_GAP,
    TRANSLATE_RETRY,
    TRANSLATE_RETRY_LIMITED,
    WIKIDATA_SPARQL,
    WIKIDATA_TIMEOUT,
)
from .manager import MealManager
from .recipe_import import (
    _OPTIONAL_MARKERS,
    _QUANTITY_RE,
    _UNIT_LOOKUP,
    _download_photo,
    _quantity_value,
    _resolve_ai_entity,
    _servings,
    _tags,
)

_LOGGER = logging.getLogger(__name__)

# The sources that come from the network, in refresh order (the quick one first,
# so the panel has full recipes while Wikidata's slow query is still running).
REMOTE_SOURCES: tuple[str, ...] = (SOURCE_MEALDB, SOURCE_WIKIDATA)

_FETCH_ERRORS = (HomeAssistantError, ClientError, TimeoutError, ValueError, OSError)
# What a failed ai_task call can raise: the provider's error, a malformed answer.
_AI_ERRORS = (HomeAssistantError, ValueError, KeyError, TypeError)

AI_DISCLAIMER = "Przepis napisany przez AI na podstawie nazwy dania — sprawdź go przed gotowaniem."


# ---------------------------------------------------------------------------
# Network
# ---------------------------------------------------------------------------


async def _fetch_bytes(
    hass: HomeAssistant,
    url: str,
    *,
    params: dict[str, str],
    timeout: float,
    accept: str = "application/json",
) -> bytes:
    """GET a fixed, trusted endpoint and return the body, size-capped.

    No SSRF guard here, unlike the URL importer: these URLs are constants,
    never user input.
    """
    host = urlparse(url).netloc
    session = async_get_clientsession(hass)
    try:
        async with session.get(
            url,
            params=params,
            headers={"User-Agent": CATALOG_USER_AGENT, "Accept": accept},
            timeout=ClientTimeout(total=timeout),
        ) as response:
            if response.status != 200:
                raise HomeAssistantError(f"{host} zwrócił HTTP {response.status}")
            body = bytearray()
            async for chunk in response.content.iter_chunked(65536):
                body.extend(chunk)
                if len(body) > CATALOG_MAX_BYTES:
                    raise HomeAssistantError(
                        f"{host} wysłał więcej niż {CATALOG_MAX_BYTES} bajtów"
                    )
            return bytes(body)
    except TimeoutError as err:
        raise HomeAssistantError(f"{host} nie odpowiedział w {timeout} s") from err
    except ClientError as err:
        raise HomeAssistantError(f"nie udało się pobrać {host}: {err}") from err


def _parse_mealdb(bodies: list[bytes]) -> list[dict[str, Any]]:
    """Every letter's JSON -> catalog records. Runs in the executor."""
    meals: list[dict[str, Any]] = []
    for body in bodies:
        payload = json.loads(body)
        if not isinstance(payload, dict):
            raise ValueError("TheMealDB: nieoczekiwany format odpowiedzi")
        # A letter with no dishes ("x") answers {"meals": null}.
        meals.extend(meal for meal in payload.get("meals") or [] if isinstance(meal, dict))
    return normalize_mealdb_all(meals)


async def _fetch_mealdb(hass: HomeAssistant) -> list[dict[str, Any]]:
    bodies: list[bytes] = []
    for index, letter in enumerate(MEALDB_LETTERS):
        if index:
            await asyncio.sleep(MEALDB_REQUEST_GAP)
        bodies.append(
            await _fetch_bytes(
                hass,
                f"{MEALDB_API}/search.php",
                params={"f": letter},
                timeout=CATALOG_TIMEOUT,
            )
        )
    return await hass.async_add_executor_job(_parse_mealdb, bodies)


def _parse_wikidata(body: bytes) -> list[dict[str, Any]]:
    payload = json.loads(body)
    if not isinstance(payload, dict):
        raise ValueError("Wikidata: nieoczekiwany format odpowiedzi")
    return normalize_wikidata_all(payload)


async def _fetch_wikidata(hass: HomeAssistant) -> list[dict[str, Any]]:
    body = await _fetch_bytes(
        hass,
        WIKIDATA_SPARQL,
        params={"query": WIKIDATA_DISH_QUERY},
        timeout=WIKIDATA_TIMEOUT,
        accept="application/sparql-results+json",
    )
    return await hass.async_add_executor_job(_parse_wikidata, body)


_FETCHERS: dict[str, Callable[[HomeAssistant], Any]] = {
    SOURCE_MEALDB: _fetch_mealdb,
    SOURCE_WIKIDATA: _fetch_wikidata,
}


# ---------------------------------------------------------------------------
# Files
# ---------------------------------------------------------------------------


def _read_file(path: str) -> dict[str, Any] | None:
    """A source file, or None when it's missing, unreadable or outdated."""
    try:
        with open(path, encoding="utf-8") as handle:
            payload = json.load(handle)
    except FileNotFoundError:
        return None
    except (OSError, ValueError) as err:
        _LOGGER.warning("Pomijam uszkodzony plik katalogu %s: %s", path, err)
        return None
    if not isinstance(payload, dict) or payload.get("schema") != CATALOG_FILE_SCHEMA:
        # An older record shape: treat as absent so the next check refetches.
        return None
    return payload


def _write_file(path: str, payload: dict[str, Any]) -> None:
    """Write atomically: a crash mid-write must not leave half a catalog."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = f"{path}.tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, path)


def _build_index(
    records: list[dict[str, Any]],
    i18n: dict[str, dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]], dict[str, str]]:
    """Translations applied; the records, ref -> record, ref -> folded search
    text. Runs in the executor."""
    shown = [translated(record, i18n.get(record["ref"])) for record in records]
    by_ref = {record["ref"]: record for record in shown}
    return shown, by_ref, {ref: haystack(record) for ref, record in by_ref.items()}


def _int(value: Any, limit: int = 1440) -> int:
    try:
        return max(0, min(limit, int(float(value or 0))))
    except (TypeError, ValueError):
        return 0


# ---------------------------------------------------------------------------
# Adopting a catalog recipe
# ---------------------------------------------------------------------------


def mealdb_ingredient(name: str, measure: str) -> dict[str, Any]:
    """One TheMealDB ingredient -> a `Recipe.ingredients` line.

    TheMealDB keeps the name and the measure apart ("Red Onions",
    "1 small finely diced"), which is a gift: the name is already clean, so only
    the measure needs parsing. What follows the number and unit ("finely
    diced", "chopped") is preparation, not shopping, and is dropped — the
    method says it again, and keeping it in the name would stop "Red Onions"
    from merging with "Red Onions" on the shopping list.

    A measure without a leading number ("Juice of 1", "For frying") becomes a
    free-text quantity, which the planner never scales or sums.
    """
    measure = " ".join(measure.split())
    quantity: float | str = ""
    unit = ""
    if match := _QUANTITY_RE.match(measure):
        quantity = _quantity_value(match.group("qty"))
        head = match.group("rest").strip().split(" ", 1)[0]
        # "175g/6oz" -> the metric half.
        unit = _UNIT_LOOKUP.get(head.split("/", 1)[0].rstrip(".").casefold(), "")
    elif measure:
        canonical = _UNIT_LOOKUP.get(measure.rstrip(".").casefold())
        if canonical:
            unit = canonical  # a bare "pinch"
        else:
            quantity = measure
    return {
        "name": name,
        "quantity": quantity,
        "unit": unit,
        "category": "",
        "optional": any(marker in measure.casefold() for marker in _OPTIONAL_MARKERS),
    }


def mealdb_draft(record: dict[str, Any]) -> dict[str, Any]:
    """A TheMealDB catalog record -> the fields `MealManager.add_recipe` takes."""
    meal_id = record["ref"].partition(":")[2]
    origin_url = MEALDB_MEAL_URL.format(id=meal_id)
    return {
        "title": record["title"],
        "tags": list(record.get("tags", [])),
        "servings": MEALDB_SERVINGS,
        "ingredients": [
            mealdb_ingredient(line["name"], line.get("measure", ""))
            for line in record.get("lines", [])
        ],
        "steps": list(record.get("steps", [])),
        "photos": [],
        "source_url": record.get("source_url") or origin_url,
        "country": (record.get("countries") or [""])[0],
        "origin": {"ref": record["ref"], "url": origin_url},
    }


def mealdb_raw_lines(record: dict[str, Any]) -> list[str]:
    """The lines as one string each — what the AI normalizer reads."""
    return [
        " ".join(f"{line.get('measure', '')} {line['name']}".split())
        for line in record.get("lines", [])
    ]


# ---------------------------------------------------------------------------
# Manager
# ---------------------------------------------------------------------------


class CatalogManager:
    """Owns the catalog files, the in-memory index and the refresh schedule."""

    def __init__(self, hass: HomeAssistant, meals: MealManager) -> None:
        self.hass = hass
        self._meals = meals
        self._records: dict[str, list[dict[str, Any]]] = {s: [] for s in REMOTE_SOURCES}
        # The records as searched and shown: with Polish titles laid over.
        self._indexed: list[dict[str, Any]] = []
        self._by_ref: dict[str, dict[str, Any]] = {}
        self._haystacks: dict[str, str] = {}
        self._fetched_at: dict[str, datetime | None] = dict.fromkeys(REMOTE_SOURCES)
        self._last_attempt: dict[str, datetime | None] = dict.fromkeys(REMOTE_SOURCES)
        self._errors: dict[str, str] = dict.fromkeys(REMOTE_SOURCES, "")
        self._refreshing: set[str] = set()
        self._lock = asyncio.Lock()
        self._task: asyncio.Task | None = None
        self._unsubs: list[Callable[[], None]] = []
        # ref -> the adopt in flight, so a double click doesn't copy twice.
        self._adopting: dict[str, asyncio.Task] = {}
        # ref -> {title, minutes}: AI translations of TheMealDB dishes.
        self._i18n: dict[str, dict[str, Any]] = {}
        self._translate_task: asyncio.Task | None = None
        self._i18n_error = ""
        self._i18n_retry_at: datetime | None = None

    # ---- lifecycle -----------------------------------------------------

    def _path(self, source: str) -> str:
        return self.hass.config.path(DOMAIN, CATALOG_SUBDIR, f"{source}.json")

    def _i18n_payload(self) -> dict[str, Any]:
        return {"schema": CATALOG_FILE_SCHEMA, "items": self._i18n}

    @property
    def enabled(self) -> bool:
        """Whether the catalog was ever downloaded — i.e. the user opted in by
        using it. Only then does the periodic check fetch anything."""
        return any(self._fetched_at.values())

    async def async_load(self) -> None:
        for source in REMOTE_SOURCES:
            payload = await self.hass.async_add_executor_job(
                _read_file, self._path(source)
            )
            if not payload:
                continue
            fetched_at = dt_util.parse_datetime(str(payload.get("fetched_at") or ""))
            items = [i for i in payload.get("items") or [] if isinstance(i, dict) and i.get("ref")]
            self._records[source] = items
            self._fetched_at[source] = fetched_at
        payload = await self.hass.async_add_executor_job(
            _read_file, self._path(CATALOG_I18N_FILE)
        )
        items = (payload or {}).get("items")
        if isinstance(items, dict):
            self._i18n = {ref: entry for ref, entry in items.items() if isinstance(entry, dict)}
        await self._async_reindex()

    @callback
    def async_start(self) -> None:
        """Begin the periodic staleness check (after HA has finished starting)."""

        @callback
        def _check(_: Any = None) -> None:
            if self.enabled:
                self.async_schedule_refresh()
                # Picks up an AI entity added since, or titles a refresh brought.
                self.async_schedule_translate()

        self._unsubs.append(async_at_started(self.hass, _check))
        self._unsubs.append(
            async_track_time_interval(self.hass, _check, CATALOG_CHECK_INTERVAL)
        )

    @callback
    def async_stop(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()
        for task in (self._task, self._translate_task):
            if task and not task.done():
                task.cancel()

    # ---- refresh -------------------------------------------------------

    def _due(self, source: str, now: datetime) -> bool:
        if source in self._refreshing:
            return False
        last = self._last_attempt[source]
        if self._errors[source] and last and now - last < CATALOG_CHECK_INTERVAL:
            return False  # back off after a failure
        fetched = self._fetched_at[source]
        return fetched is None or now - fetched >= CATALOG_MAX_AGE[source]

    @callback
    def async_ensure(self) -> None:
        """First use: start downloading whatever has never been downloaded."""
        now = dt_util.utcnow()
        missing = [
            s for s in REMOTE_SOURCES if self._fetched_at[s] is None and self._due(s, now)
        ]
        if missing:
            self.async_schedule_refresh(sources=missing)

    @callback
    def async_schedule_refresh(
        self, *, force: bool = False, sources: list[str] | None = None
    ) -> bool:
        """Refresh in the background. False if a refresh is already running."""
        if self._task and not self._task.done():
            return False
        self._task = self.hass.async_create_background_task(
            self.async_refresh(force=force, sources=sources),
            f"{DOMAIN} catalog refresh",
        )
        return True

    async def async_refresh(
        self, *, force: bool = False, sources: list[str] | None = None
    ) -> None:
        async with self._lock:
            for source in sources or REMOTE_SOURCES:
                now = dt_util.utcnow()
                if not force and not self._due(source, now):
                    continue
                self._refreshing.add(source)
                self._last_attempt[source] = now
                self._notify()
                try:
                    await self._async_refresh_source(source)
                except _FETCH_ERRORS as err:
                    self._errors[source] = str(err) or type(err).__name__
                    _LOGGER.warning(
                        "Nie udało się odświeżyć katalogu %s (zostają poprzednie dane): %s",
                        source,
                        self._errors[source],
                    )
                finally:
                    self._refreshing.discard(source)
                    self._notify()

    async def _async_refresh_source(self, source: str) -> None:
        items = await _FETCHERS[source](self.hass)
        if not items:
            # Never swap a working catalog for an empty one.
            raise HomeAssistantError(f"{source}: odpowiedź bez żadnych dań")
        fetched_at = dt_util.utcnow()
        await self.hass.async_add_executor_job(
            _write_file,
            self._path(source),
            {
                "schema": CATALOG_FILE_SCHEMA,
                "source": source,
                "fetched_at": fetched_at.isoformat(),
                "items": items,
            },
        )
        self._records[source] = items
        self._fetched_at[source] = fetched_at
        self._errors[source] = ""
        await self._async_reindex()
        _LOGGER.info("Katalog %s: %d pozycji", source, len(items))
        if source == SOURCE_MEALDB:
            self.async_schedule_translate()

    async def _async_reindex(self) -> None:
        records = [r for source in REMOTE_SOURCES for r in self._records[source]]
        self._indexed, self._by_ref, self._haystacks = await self.hass.async_add_executor_job(
            _build_index, records, dict(self._i18n)
        )

    @callback
    def _notify(self) -> None:
        async_dispatcher_send(self.hass, SIGNAL_CATALOG_UPDATE)

    # ---- reads ---------------------------------------------------------

    def _mine(self) -> list[dict[str, Any]]:
        return [mine_record(recipe) for recipe in self._meals.data.recipes.values()]

    def search(self, **params: Any) -> dict[str, Any]:
        """Own recipes + catalog in one listing. See `catalog_index.search`."""
        return search(self._mine() + self._indexed, self._haystacks, **params)

    def get(self, ref: str) -> dict[str, Any]:
        """The full record behind a search result. KeyError if unknown."""
        source, _, key = ref.partition(":")
        if source == SOURCE_MINE:
            recipe = self._meals.data.recipes.get(key)
            if recipe is None:
                raise KeyError(f"nie ma przepisu {key}")
            return {
                **mine_record(recipe),
                "recipe": dataclasses.asdict(recipe),
            }
        record = self._by_ref.get(ref)
        if record is None:
            raise KeyError(f"nie ma w katalogu: {ref}")
        return dict(record)

    # ---- Polish titles (background) ---------------------------------------

    def _untranslated(self) -> list[dict[str, Any]]:
        return [r for r in self._records[SOURCE_MEALDB] if r["ref"] not in self._i18n]

    @callback
    def async_schedule_translate(self, *, force: bool = False) -> bool:
        """Translate the TheMealDB titles nobody translated yet, in the background.

        Needs an `ai_task` entity. After a failure it waits (6 h, or 24 h after the
        provider's limit) unless `force`. False when nothing was started.
        """
        if self._translate_task and not self._translate_task.done():
            return False
        entity = _resolve_ai_entity(self.hass, None)
        if not entity or not self._untranslated():
            return False
        if not force and self._i18n_retry_at and dt_util.utcnow() < self._i18n_retry_at:
            return False
        self._translate_task = self.hass.async_create_background_task(
            self._async_translate(entity), f"{DOMAIN} catalog translation"
        )
        return True

    async def async_reset_translations(self) -> None:
        """Forget every translation (e.g. after a poor model); the next run redoes them."""
        if self._translate_task and not self._translate_task.done():
            self._translate_task.cancel()
        self._i18n = {}
        self._i18n_error = ""
        self._i18n_retry_at = None
        await self.hass.async_add_executor_job(
            _write_file, self._path(CATALOG_I18N_FILE), self._i18n_payload()
        )
        await self._async_reindex()
        self._notify()

    async def _async_translate(self, entity: str) -> None:
        self._i18n_error = ""
        self._notify()
        attempted: set[str] = set()
        try:
            while batch := [
                r for r in self._untranslated() if r["ref"] not in attempted
            ][:TRANSLATE_BATCH]:
                if attempted:
                    await asyncio.sleep(TRANSLATE_GAP)
                attempted.update(r["ref"] for r in batch)
                got = await async_translate_titles(self.hass, entity, batch)
                if not got:
                    raise HomeAssistantError("AI nie zwróciło żadnego tytułu")
                self._i18n.update(got)
                await self.hass.async_add_executor_job(
                    _write_file, self._path(CATALOG_I18N_FILE), self._i18n_payload()
                )
                await self._async_reindex()
                self._notify()
            self._i18n_retry_at = None
        except _AI_ERRORS as err:
            limited = is_rate_limited(err)
            self._i18n_error = (
                "Wyczerpał się dzienny limit zapytań AI; dokończę jutro."
                if limited
                else f"Tłumaczenie przerwane: {err}"
            )
            self._i18n_retry_at = dt_util.utcnow() + (
                TRANSLATE_RETRY_LIMITED if limited else TRANSLATE_RETRY
            )
            _LOGGER.warning("Tłumaczenie tytułów katalogu przerwane: %s", err)
        finally:
            self._notify()

    # ---- "Na co masz ochotę?" ---------------------------------------------

    def _recent_titles(self, days: int = 7) -> list[str]:
        today = dt_util.now().date()
        since = (today - timedelta(days=days)).isoformat()
        recipes = self._meals.data.recipes
        titles = [
            recipes[entry.recipe_id].title
            for entry in sorted(self._meals.data.plan.values(), key=lambda e: e.date)
            if since <= entry.date <= today.isoformat() and entry.recipe_id in recipes
        ]
        return list(dict.fromkeys(titles))

    async def async_suggest(
        self, text: str, *, include_ideas: bool = False, **filters: Any
    ) -> dict[str, Any]:
        """Up to SUGGEST_MAX dishes for a sentence, within the panel's filters.

        One AI call over every dish the filters allow. Without an AI entity, or
        when the call fails or finds nothing, the best word matches stand in and
        `notice` says why. Returns `{items, used_ai, notice, candidates}`; each
        item is a search summary plus `reason`.
        """
        sources = filters.pop("sources", None) or [SOURCE_MINE, SOURCE_MEALDB] + (
            [SOURCE_WIKIDATA] if include_ideas else []
        )
        records = self._mine() + self._indexed
        pool = {record["ref"]: record for record in records}
        # Full recipes first (they fit the cap whole); ideas fill the rest in a
        # shuffle that holds for the day, so the cap doesn't always cut the same
        # end of the alphabet.
        full = [s for s in sources if s != SOURCE_WIKIDATA]
        hits = (
            search(records, self._haystacks, sources=full, limit=len(records), **filters)["items"]
            if full
            else []
        )
        if SOURCE_WIKIDATA in sources:
            hits += search(
                records,
                self._haystacks,
                sources=[SOURCE_WIKIDATA],
                sort="random",
                seed=dt_util.now().date().toordinal(),
                limit=len(records),
                **filters,
            )["items"]
        candidates = [pool[item["ref"]] for item in hits][:SUGGEST_MAX_CANDIDATES]
        if not candidates:
            return {
                "items": [],
                "used_ai": False,
                "notice": "Żadne danie nie pasuje do filtrów — zdejmij któryś.",
                "candidates": 0,
            }

        entity = _resolve_ai_entity(self.hass, None)
        if entity:
            try:
                picks = await async_suggest(
                    self.hass,
                    entity,
                    text=text,
                    candidates=candidates,
                    recent_titles=self._recent_titles(),
                    today=dt_util.now().date(),
                )
            except _AI_ERRORS as err:
                _LOGGER.debug("Catalog suggestion failed: %s", err)
                notice = (
                    "Wyczerpał się dzienny limit zapytań AI — poniżej dopasowanie po słowach."
                    if is_rate_limited(err)
                    else f"AI nie odpowiedziało ({err}) — poniżej dopasowanie po słowach."
                )
            else:
                if picks:
                    return {
                        "items": [
                            {**summary(pool[pick["ref"]]), "reason": pick["reason"]}
                            for pick in picks
                        ],
                        "used_ai": True,
                        "notice": "",
                        "candidates": len(candidates),
                    }
                notice = "AI nie znalazło nic pasującego — poniżej dopasowanie po słowach."
        else:
            notice = (
                "Bez zadania AI dopasowuję dania po słowach. Dodaj integrację AI "
                "(np. Google Gemini), żeby dostawać trafniejsze propozycje."
            )

        ranked = keyword_rank(candidates, self._haystacks, text, limit=SUGGEST_MAX)
        return {
            "items": [
                {**summary(record), "reason": f"Pasuje do: {', '.join(words)}."}
                for record, words in ranked
            ],
            "used_ai": False,
            "notice": notice,
            "candidates": len(candidates),
        }

    # ---- recipe for an idea ---------------------------------------------------

    async def async_idea_recipe(self, ref: str) -> dict[str, Any]:
        """Have the AI write a recipe for a Wikidata idea; nothing is saved.

        Returns the same shape as `import_url` (`{draft, source: "ai_idea",
        used_ai, warnings}`), so the panel opens it in the editor for review. KeyError for
        an unknown ref, ValueError for anything but an idea, HomeAssistantError
        without an AI entity or when the call fails.
        """
        record = self._by_ref.get(ref)
        if record is None:
            raise KeyError(f"nie ma w katalogu: {ref}")
        if record["source"] != SOURCE_WIKIDATA:
            raise ValueError("To nie jest pomysł z Wikidaty — ten przepis już istnieje.")
        entity = _resolve_ai_entity(self.hass, None)
        if not entity:
            raise HomeAssistantError(
                "Do pisania przepisów potrzebne jest zadanie AI. Dodaj integrację AI "
                "(np. Google Gemini) i ustaw ją jako domyślne zadanie AI."
            )
        known_tags = [tag.name for tag in self._meals.data.tags]
        data = await async_idea_recipe(self.hass, entity, record, known_tags)

        title = record["title"]
        description = " ".join(str(data.get("description") or "").split())
        draft = {
            "title": title,
            "description": f"{AI_DISCLAIMER} {description}".strip()[:500],
            "tags": _tags(
                {"keywords": [t for t in data.get("tags") or [] if isinstance(t, str)]},
                known_tags,
                title,
            ),
            "servings": _servings(data.get("servings")),
            "prep_minutes": _int(data.get("prep_minutes")),
            "cook_minutes": _int(data.get("cook_minutes")),
            "ingredients": data["ingredients"],
            "steps": data["steps"],
            "nutrition": {},
            "photos": [],
            "source_url": record.get("wiki_url", ""),
            "country": (record.get("countries") or [""])[0],
            "origin": {"ref": ref, "url": record.get("wiki_url", "")},
        }
        warnings = ["Przepis napisało AI — sprawdź składniki i kroki przed zapisaniem."]
        if record.get("image"):
            if path := await _download_photo(self.hass, [f"{record['image']}?width=800"]):
                draft["photos"] = [path]
            else:
                warnings.append("Nie udało się pobrać zdjęcia.")
        return {"draft": draft, "source": "ai_idea", "used_ai": True, "warnings": warnings}

    # ---- adopt -----------------------------------------------------------

    async def async_adopt(self, ref: str, *, use_ai: bool = True) -> dict[str, Any]:
        """Make sure catalog record `ref` exists as one of the user's recipes.

        Returns `{recipe_id, created, used_ai, warnings}`. KeyError for an
        unknown ref, ValueError for a Wikidata idea (it has no recipe to copy).
        """
        source, _, key = ref.partition(":")
        if source == SOURCE_MINE:
            if key not in self._meals.data.recipes:
                raise KeyError(f"nie ma przepisu {key}")
            return {"recipe_id": key, "created": False, "used_ai": False, "warnings": []}

        record = self._by_ref.get(ref)
        if record is None:
            raise KeyError(f"nie ma w katalogu: {ref}")
        if not record.get("has_recipe"):
            raise ValueError(
                "To tylko pomysł na danie, bez przepisu. Zaimportuj przepis z adresu "
                "URL albo dodaj go ręcznie."
            )
        if existing := self._meals.find_recipe_by_origin(ref):
            return {"recipe_id": existing.id, "created": False, "used_ai": False, "warnings": []}

        if task := self._adopting.get(ref):
            return await asyncio.shield(task)
        task = self.hass.async_create_task(self._async_copy(record, use_ai=use_ai))
        self._adopting[ref] = task
        task.add_done_callback(lambda _: self._adopting.pop(ref, None))
        # Shielded: a client that disconnects mid-copy must not leave half a copy.
        return await asyncio.shield(task)

    async def _async_copy(self, record: dict[str, Any], *, use_ai: bool) -> dict[str, Any]:
        draft = mealdb_draft(record)
        warnings: list[str] = []
        used_ai = False

        # The AI pass puts the recipe into Polish and assigns shopping categories,
        # in one call. It never blocks the copy: without it the recipe stays in
        # English and its lines export under "inne".
        entity = _resolve_ai_entity(self.hass, None) if use_ai else None
        raw_lines = mealdb_raw_lines(record)
        if entity and raw_lines:
            try:
                polish = await async_translate_recipe(
                    self.hass,
                    entity,
                    title=record.get("title_en") or record["title"],
                    raw_lines=raw_lines,
                    steps=draft["steps"],
                )
            except _AI_ERRORS as err:
                _LOGGER.debug("AI translation of %s failed: %s", record["ref"], err)
                warnings.append(
                    f"Tłumaczenie przez AI nie powiodło się ({err}); przepis zostaje po "
                    "angielsku, a składniki bez kategorii."
                )
            else:
                draft["ingredients"] = polish["ingredients"]
                draft["steps"] = polish["steps"] or draft["steps"]
                # A title already translated for the listing wins, so the copy keeps
                # the name it was picked by.
                if record["ref"] not in self._i18n:
                    draft["title"] = polish["title"]
                used_ai = True
        elif use_ai:
            warnings.append(
                "Bez encji zadań AI składniki nie mają kategorii — na liście zakupów "
                "trafią do „inne”."
            )

        if record.get("image"):
            if path := await _download_photo(self.hass, [record["image"]]):
                draft["photos"] = [path]
            else:
                warnings.append("Nie udało się pobrać zdjęcia.")

        recipe_id = self._meals.add_recipe(draft.pop("title"), **draft)
        return {"recipe_id": recipe_id, "created": True, "used_ai": used_ai, "warnings": warnings}

    def status(self) -> dict[str, Any]:
        mealdb_refs = {r["ref"] for r in self._records[SOURCE_MEALDB]}
        countries = {
            code
            for records in self._records.values()
            for record in records
            for code in record.get("countries", [])
        }
        return {
            "enabled": self.enabled,
            "countries": len(countries),
            "sources": {
                source: {
                    "count": len(self._records[source]),
                    "fetched_at": (
                        self._fetched_at[source].isoformat()
                        if self._fetched_at[source]
                        else None
                    ),
                    "refreshing": source in self._refreshing,
                    "error": self._errors[source],
                }
                for source in REMOTE_SOURCES
            },
            # The ai_task entity the catalog would use; "" = none (word matching only).
            "ai_entity": _resolve_ai_entity(self.hass, None) or "",
            "i18n": {
                "translated": len(mealdb_refs & self._i18n.keys()),
                "total": len(mealdb_refs),
                "running": bool(self._translate_task and not self._translate_task.done()),
                "error": self._i18n_error,
            },
        }

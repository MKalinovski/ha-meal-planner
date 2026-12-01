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
"""

from __future__ import annotations

import asyncio
import dataclasses
import json
import logging
import os
from collections.abc import Callable
from datetime import datetime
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

from .catalog_index import (
    SOURCE_MEALDB,
    SOURCE_MINE,
    SOURCE_WIKIDATA,
    WIKIDATA_DISH_QUERY,
    haystack,
    mine_record,
    normalize_mealdb_all,
    normalize_wikidata_all,
    search,
)
from .const import (
    CATALOG_CHECK_INTERVAL,
    CATALOG_FILE_SCHEMA,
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
    WIKIDATA_SPARQL,
    WIKIDATA_TIMEOUT,
)
from .manager import MealManager
from .recipe_import import (
    _OPTIONAL_MARKERS,
    _QUANTITY_RE,
    _UNIT_LOOKUP,
    _ai_normalize,
    _download_photo,
    _quantity_value,
    _resolve_ai_entity,
)

_LOGGER = logging.getLogger(__name__)

# The sources that come from the network, in refresh order (the quick one first,
# so the panel has full recipes while Wikidata's slow query is still running).
REMOTE_SOURCES: tuple[str, ...] = (SOURCE_MEALDB, SOURCE_WIKIDATA)

_FETCH_ERRORS = (HomeAssistantError, ClientError, TimeoutError, ValueError, OSError)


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
) -> tuple[dict[str, dict[str, Any]], dict[str, str]]:
    """ref -> record, ref -> folded search text. Runs in the executor."""
    by_ref = {record["ref"]: record for record in records}
    return by_ref, {ref: haystack(record) for ref, record in by_ref.items()}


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

    # ---- lifecycle -----------------------------------------------------

    def _path(self, source: str) -> str:
        return self.hass.config.path(DOMAIN, CATALOG_SUBDIR, f"{source}.json")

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
        await self._async_reindex()

    @callback
    def async_start(self) -> None:
        """Begin the periodic staleness check (after HA has finished starting)."""

        @callback
        def _check(_: Any = None) -> None:
            if self.enabled:
                self.async_schedule_refresh()

        self._unsubs.append(async_at_started(self.hass, _check))
        self._unsubs.append(
            async_track_time_interval(self.hass, _check, CATALOG_CHECK_INTERVAL)
        )

    @callback
    def async_stop(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()
        if self._task and not self._task.done():
            self._task.cancel()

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

    async def _async_reindex(self) -> None:
        records = [r for source in REMOTE_SOURCES for r in self._records[source]]
        self._by_ref, self._haystacks = await self.hass.async_add_executor_job(
            _build_index, records
        )

    @callback
    def _notify(self) -> None:
        async_dispatcher_send(self.hass, SIGNAL_CATALOG_UPDATE)

    # ---- reads ---------------------------------------------------------

    def _mine(self) -> list[dict[str, Any]]:
        return [mine_record(recipe) for recipe in self._meals.data.recipes.values()]

    def search(self, **params: Any) -> dict[str, Any]:
        """Own recipes + catalog in one listing. See `catalog_index.search`."""
        records = self._mine()
        for source in REMOTE_SOURCES:
            records.extend(self._records[source])
        return search(records, self._haystacks, **params)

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

        # The AI pass assigns shopping categories (and tidies names). It never
        # blocks the copy: without it the lines just export under "inne".
        entity = _resolve_ai_entity(self.hass, None) if use_ai else None
        raw_lines = mealdb_raw_lines(record)
        if entity and raw_lines:
            known_tags = [tag.name for tag in self._meals.data.tags]
            try:
                await _ai_normalize(self.hass, entity, raw_lines, draft, known_tags)
                used_ai = True
            except (HomeAssistantError, ValueError, KeyError) as err:
                _LOGGER.debug("AI normalization of %s failed: %s", record["ref"], err)
                warnings.append(
                    f"Porządkowanie składników przez AI nie powiodło się ({err}); "
                    "kategorie zostały puste."
                )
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
        }

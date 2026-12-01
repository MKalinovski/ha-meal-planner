"""MealManager — in-memory source of truth, persisted via Store.

Every mutation updates memory, schedules a (debounced) save, fires the update
signal (so WebSocket subscribers + entities refresh), and emits a bus event.
Reads are served from memory. All mutation methods are @callback (sync) — they
never block the event loop. (Structure mirrors the family_shopping reference
implementation.)
"""

from __future__ import annotations

import dataclasses
from datetime import date as date_cls
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.uuid import random_uuid_hex

from .const import (
    DEFAULT_TAGS,
    DOMAIN,
    EVENT_UPDATED,
    LEGACY_CATEGORIES_PL,
    LEGACY_TAGS_PL,
    SAVE_DELAY,
    SIGNAL_UPDATE,
    SLOTS,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .countries import COUNTRY_NAMES
from .models import MealData, PlanEntry, Recipe, Tag

# Recipe fields the frontend/services may set besides the title.
RECIPE_FIELDS = {
    "title",
    "description",
    "tags",
    "servings",
    "prep_minutes",
    "cook_minutes",
    "ingredients",
    "steps",
    "nutrition",
    "photos",
    "source_url",
    "country",
    "origin",
}

# The only keys `Recipe.origin` keeps; everything is a string.
_ORIGIN_KEYS = ("ref", "url")

_SLOT_ORDER = {slot: i for i, slot in enumerate(SLOTS)}


def _norm(text: str) -> str:
    return text.strip().casefold()


def _parse_date(value: str) -> date_cls:
    """Parse a plan date, raising ValueError on anything non-YYYY-MM-DD."""
    try:
        return date_cls.fromisoformat(str(value).strip())
    except (ValueError, TypeError) as err:
        raise ValueError(f"invalid date (expected YYYY-MM-DD): {value!r}") from err


def _parse_qty(value: Any) -> float | None:
    """Numeric value of a free-form quantity, or None if it isn't numeric."""
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    try:
        return float(str(value).strip())
    except ValueError:
        return None


def _format_qty(value: float) -> int | float:
    """Trim float noise: 2.0 -> 2, 1.3333.. -> 1.33."""
    rounded = round(value, 2)
    if rounded == int(rounded):
        return int(rounded)
    return rounded


def _clean_ingredients(raw: Any) -> list[dict[str, Any]]:
    """Normalize ingredient lines; drop nameless ones, ignore unknown keys."""
    lines: list[dict[str, Any]] = []
    if not isinstance(raw, list):
        raise ValueError("ingredients must be a list")
    for entry in raw:
        if not isinstance(entry, dict):
            raise ValueError("each ingredient must be an object")
        name = str(entry.get("name", "")).strip()
        if not name:
            continue
        quantity = entry.get("quantity", "")
        if not isinstance(quantity, (int, float)) or isinstance(quantity, bool):
            quantity = str(quantity).strip() if quantity is not None else ""
        lines.append(
            {
                "name": name,
                "quantity": quantity,
                "unit": str(entry.get("unit", "")).strip(),
                "category": str(entry.get("category", "")).strip(),
                "optional": bool(entry.get("optional", False)),
            }
        )
    return lines


def _clean_photos(raw: Any) -> list[str]:
    if not isinstance(raw, list):
        raise ValueError("photos must be a list of media paths")
    return [str(p).strip() for p in raw if str(p).strip()]


def _clean_steps(raw: Any) -> list[str]:
    if not isinstance(raw, list):
        raise ValueError("steps must be a list of strings")
    return [str(s).strip() for s in raw if str(s).strip()]


def _clean_tags(raw: Any) -> list[str]:
    if not isinstance(raw, list):
        raise ValueError("tags must be a list of strings")
    seen: list[str] = []
    for tag in (str(t).strip() for t in raw):
        if tag and tag.casefold() not in {s.casefold() for s in seen}:
            seen.append(tag)
    return seen


def _clean_country(raw: Any) -> str:
    code = str(raw).strip().upper()
    if code and code not in COUNTRY_NAMES:
        raise ValueError(f"nieznany kod kraju: {raw!r}")
    return code


def _clean_origin(raw: Any) -> dict[str, str]:
    if not isinstance(raw, dict):
        raise ValueError("origin must be an object")
    return {k: str(raw[k]).strip() for k in _ORIGIN_KEYS if str(raw.get(k) or "").strip()}


def _clean_servings(raw: Any) -> int:
    try:
        servings = int(raw)
    except (TypeError, ValueError) as err:
        raise ValueError(f"invalid servings: {raw!r}") from err
    if servings < 1:
        raise ValueError("servings must be >= 1")
    return servings


def _clean_minutes(raw: Any, label: str) -> int:
    try:
        minutes = int(raw)
    except (TypeError, ValueError) as err:
        raise ValueError(f"invalid {label}: {raw!r}") from err
    return max(0, minutes)


class MealManager:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.data = MealData()

    async def async_load(self) -> None:
        raw = await self._store.async_load()
        if raw:
            self.data = MealData.from_dict(raw)
        self._seed_tags()
        self._localize_presets()

    @callback
    def _localize_presets(self) -> None:
        """Rename the English presets of older versions to Polish, once.

        Only exact preset names change (tags in the vocabulary and on recipes,
        ingredient categories); anything the user typed is left as it is.
        """
        if self.data.localized:
            return
        for tag in self.data.tags:
            tag.name = LEGACY_TAGS_PL.get(tag.name, tag.name)
        for recipe in self.data.recipes.values():
            recipe.tags = [LEGACY_TAGS_PL.get(t, t) for t in recipe.tags]
            for line in recipe.ingredients:
                category = line.get("category")
                if category in LEGACY_CATEGORIES_PL:
                    line["category"] = LEGACY_CATEGORIES_PL[category]
        self.data.localized = True
        self._store.async_delay_save(self.data.to_dict, SAVE_DELAY)

    @callback
    def _seed_tags(self) -> None:
        """Populate the vocabulary once: the presets plus whatever recipes use."""
        if self.data.tags_seeded:
            return
        names: list[str] = list(DEFAULT_TAGS)
        known = {_norm(n) for n in names}
        for recipe in self.data.recipes.values():
            for tag in recipe.tags:
                if _norm(tag) not in known:
                    known.add(_norm(tag))
                    names.append(tag)
        self.data.tags = [Tag(name=n) for n in names]
        self.data.tags_seeded = True
        self._store.async_delay_save(self.data.to_dict, SAVE_DELAY)

    # ---- internals -------------------------------------------------------

    @callback
    def _save_and_notify(self) -> None:
        self._store.async_delay_save(self.data.to_dict, SAVE_DELAY)
        async_dispatcher_send(self.hass, SIGNAL_UPDATE)
        self.hass.bus.async_fire(EVENT_UPDATED)

    def _require_recipe(self, recipe_id: str) -> Recipe:
        recipe = self.data.recipes.get(recipe_id)
        if recipe is None:
            raise KeyError(f"unknown recipe: {recipe_id}")
        return recipe

    def _clean_recipe_fields(self, fields: dict[str, Any]) -> dict[str, Any]:
        """Validate/normalize a partial set of recipe fields (ValueError on bad)."""
        cleaned: dict[str, Any] = {}
        for key, value in fields.items():
            if key not in RECIPE_FIELDS or value is None:
                continue
            if key == "title":
                title = str(value).strip()
                if not title:
                    raise ValueError("podaj tytuł przepisu")
                cleaned["title"] = title
            elif key == "tags":
                cleaned["tags"] = _clean_tags(value)
            elif key == "servings":
                cleaned["servings"] = _clean_servings(value)
            elif key in ("prep_minutes", "cook_minutes"):
                cleaned[key] = _clean_minutes(value, key)
            elif key == "ingredients":
                cleaned["ingredients"] = _clean_ingredients(value)
            elif key == "steps":
                cleaned["steps"] = _clean_steps(value)
            elif key == "photos":
                cleaned["photos"] = _clean_photos(value)
            elif key == "country":
                cleaned["country"] = _clean_country(value)
            elif key == "origin":
                cleaned["origin"] = _clean_origin(value)
            elif key == "nutrition":
                if not isinstance(value, dict):
                    raise ValueError("nutrition must be an object")
                cleaned["nutrition"] = dict(value)
            else:  # description, source_url
                cleaned[key] = str(value)
        return cleaned

    # ---- reads -----------------------------------------------------------

    @callback
    def get_state(self) -> dict[str, Any]:
        """Full snapshot pushed to WS subscribers (recipes + plan + tags)."""
        return {
            "recipes": [dataclasses.asdict(r) for r in self.data.recipes.values()],
            "plan": [dataclasses.asdict(e) for e in self.data.plan.values()],
            "tags": [
                {**dataclasses.asdict(t), "usage": self.tag_usage(t.name)}
                for t in self.data.tags
            ],
        }

    @callback
    def find_recipe_by_title(self, title: str) -> Recipe | None:
        target = _norm(title)
        return next(
            (r for r in self.data.recipes.values() if _norm(r.title) == target), None
        )

    @callback
    def find_recipe_by_origin(self, ref: str) -> Recipe | None:
        """The copy of catalog record `ref`, if it was copied before."""
        return next(
            (r for r in self.data.recipes.values() if r.origin.get("ref") == ref), None
        )

    @callback
    def plan_entries_sorted(self) -> list[PlanEntry]:
        """Plan entries in chronological (date, slot) order."""
        return sorted(
            self.data.plan.values(),
            key=lambda e: (e.date, _SLOT_ORDER.get(e.slot, len(SLOTS))),
        )

    @callback
    def plan_entries_between(self, start: date_cls, end: date_cls) -> list[PlanEntry]:
        """Entries with start <= date <= end (inclusive), sorted."""
        return [
            e
            for e in self.plan_entries_sorted()
            if start <= _parse_date(e.date) <= end
        ]

    # ---- recipes ---------------------------------------------------------

    @callback
    def add_recipe(self, title: str, **fields: Any) -> str:
        cleaned = self._clean_recipe_fields({**fields, "title": title})
        if "title" not in cleaned:
            raise ValueError("podaj tytuł przepisu")
        recipe = Recipe(
            id=random_uuid_hex(),
            title=cleaned.pop("title"),
            created_at=dt_util.utcnow().isoformat(),
        )
        for key, value in cleaned.items():
            setattr(recipe, key, value)
        self.data.recipes[recipe.id] = recipe
        self._save_and_notify()
        return recipe.id

    @callback
    def update_recipe(self, recipe_id: str, **fields: Any) -> None:
        recipe = self._require_recipe(recipe_id)
        cleaned = self._clean_recipe_fields(fields)
        for key, value in cleaned.items():
            setattr(recipe, key, value)
        self._save_and_notify()

    @callback
    def delete_recipe(self, recipe_id: str) -> list[str]:
        """Delete a recipe and every plan entry that references it.

        Returns the recipe's photo paths, which are now orphaned — the caller
        deletes the files (I/O can't happen in this @callback).
        """
        recipe = self._require_recipe(recipe_id)
        photos = list(recipe.photos)
        self.data.recipes.pop(recipe_id, None)
        self.data.plan = {
            k: e for k, e in self.data.plan.items() if e.recipe_id != recipe_id
        }
        self._save_and_notify()
        return photos

    # ---- tag vocabulary ---------------------------------------------------

    def _find_tag(self, name: str) -> Tag:
        target = _norm(name)
        tag = next((t for t in self.data.tags if _norm(t.name) == target), None)
        if tag is None:
            raise KeyError(f"unknown tag: {name!r}")
        return tag

    @callback
    def tag_usage(self, name: str) -> int:
        """How many recipes carry this tag."""
        target = _norm(name)
        return sum(
            1
            for r in self.data.recipes.values()
            if any(_norm(t) == target for t in r.tags)
        )

    @callback
    def add_tag(self, name: str, color: str = "") -> None:
        clean = str(name).strip()
        if not clean:
            raise ValueError("podaj nazwę tagu")
        if any(_norm(t.name) == _norm(clean) for t in self.data.tags):
            raise ValueError(f"taki tag już istnieje: {clean!r}")
        self.data.tags.append(Tag(name=clean, color=str(color).strip()))
        self._save_and_notify()

    @callback
    def update_tag(
        self, name: str, new_name: str | None = None, color: str | None = None
    ) -> None:
        """Rename and/or recolor a tag, cascading a rename onto every recipe."""
        tag = self._find_tag(name)

        if color is not None:
            tag.color = str(color).strip()

        if new_name is not None:
            clean = str(new_name).strip()
            if not clean:
                raise ValueError("podaj nazwę tagu")
            if _norm(clean) != _norm(tag.name) and any(
                _norm(t.name) == _norm(clean) for t in self.data.tags
            ):
                raise ValueError(f"taki tag już istnieje: {clean!r}")
            old = tag.name
            tag.name = clean
            # The tag string on a recipe *is* the reference, so carry it over.
            for recipe in self.data.recipes.values():
                recipe.tags = [clean if _norm(t) == _norm(old) else t for t in recipe.tags]

        self._save_and_notify()

    @callback
    def delete_tag(self, name: str) -> None:
        tag = self._find_tag(name)
        used = self.tag_usage(tag.name)
        if used:
            raise ValueError(
                f"tag {tag.name!r} jest używany w przepisach ({used}) — "
                "najpierw go z nich usuń"
            )
        self.data.tags = [t for t in self.data.tags if _norm(t.name) != _norm(tag.name)]
        self._save_and_notify()

    # ---- plan ------------------------------------------------------------

    @callback
    def set_plan(
        self,
        date: str,
        slot: str,
        recipe_id: str,
        servings: int | None = None,
    ) -> str:
        """Plan a recipe for date+slot, replacing any existing entry there."""
        day = _parse_date(date)
        slot = str(slot).strip().casefold()
        if slot not in SLOTS:
            raise ValueError(f"invalid slot: {slot!r} (expected one of {SLOTS})")
        recipe = self._require_recipe(recipe_id)
        planned = recipe.servings if servings is None else _clean_servings(servings)

        # One entry per date+slot: drop whatever was there before.
        self.data.plan = {
            k: e
            for k, e in self.data.plan.items()
            if not (e.date == day.isoformat() and e.slot == slot)
        }
        entry = PlanEntry(
            id=random_uuid_hex(),
            date=day.isoformat(),
            slot=slot,
            recipe_id=recipe_id,
            servings=planned,
        )
        self.data.plan[entry.id] = entry
        self._save_and_notify()
        return entry.id

    @callback
    def remove_plan(self, entry_id: str) -> None:
        if entry_id not in self.data.plan:
            raise KeyError(f"unknown plan entry: {entry_id}")
        self.data.plan.pop(entry_id)
        self._save_and_notify()

    @callback
    def add_to_plan_by_title(
        self, date: str, slot: str, title: str, servings: int | None = None
    ) -> str:
        """Service-friendly set_plan that resolves the recipe by title."""
        recipe = self.find_recipe_by_title(title)
        if recipe is None:
            raise KeyError(f"unknown recipe: {title!r}")
        return self.set_plan(date, slot, recipe.id, servings)

    # ---- aggregation (shopping export) ------------------------------------

    @callback
    def aggregate(self, start_date: str, end_date: str) -> list[dict[str, Any]]:
        """Merge the ingredients of every meal planned in [start, end].

        Quantities are scaled by planned/recipe servings. Lines with the same
        normalized name+unit merge by summing numeric quantities; non-numeric
        quantities (and incompatible units) stay as separate text/lines.

        Each line carries a `key` (normalized name + unit) that is stable across
        calls, so the shopping review can check items off and `export_to_shopping`
        can skip the ones the household already has.
        """
        start = _parse_date(start_date)
        end = _parse_date(end_date)
        if start > end:
            raise ValueError("start_date must be on or before end_date")

        buckets: dict[tuple[str, str], dict[str, Any]] = {}
        for entry in self.plan_entries_between(start, end):
            recipe = self.data.recipes.get(entry.recipe_id)
            if recipe is None:
                continue  # tombstoned recipe; nothing to buy
            base = recipe.servings if recipe.servings > 0 else 1
            factor = entry.servings / base if entry.servings > 0 else 1.0
            for line in recipe.ingredients:
                name = str(line.get("name", "")).strip()
                if not name:
                    continue
                unit = str(line.get("unit", "")).strip()
                key = (_norm(name), _norm(unit))
                bucket = buckets.setdefault(
                    key,
                    {
                        "name": name,
                        "unit": unit,
                        "category": "",
                        "total": 0.0,
                        "has_numeric": False,
                        "texts": [],
                        "sources": [],
                    },
                )
                if not bucket["category"]:
                    bucket["category"] = str(line.get("category", "")).strip()
                qty = _parse_qty(line.get("quantity"))
                if qty is not None:
                    bucket["total"] += qty * factor
                    bucket["has_numeric"] = True
                else:
                    text = str(line.get("quantity", "") or "").strip()
                    if text and text not in bucket["texts"]:
                        bucket["texts"].append(text)
                if recipe.title not in bucket["sources"]:
                    bucket["sources"].append(recipe.title)

        items: list[dict[str, Any]] = []
        for (norm_name, norm_unit), bucket in buckets.items():
            quantity: Any
            if bucket["has_numeric"] and bucket["texts"]:
                parts = [str(_format_qty(bucket["total"]))] + bucket["texts"]
                quantity = " + ".join(parts)
            elif bucket["has_numeric"]:
                quantity = _format_qty(bucket["total"])
            else:
                quantity = " + ".join(bucket["texts"])
            items.append(
                {
                    "key": f"{norm_name}|{norm_unit}",
                    "name": bucket["name"],
                    "quantity": quantity,
                    "unit": bucket["unit"],
                    "category": bucket["category"],
                    "sources": bucket["sources"],
                }
            )
        items.sort(key=lambda i: (_norm(i["category"]), _norm(i["name"])))
        return items

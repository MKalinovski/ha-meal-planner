"""Public services — the automatable / cross-integration contract.

`export_to_shopping` aggregates every ingredient the planned meals need for a
date range and pushes them onto a shopping sub-list by calling the
family_shopping.add_items service (services only — no cross-imports, per
docs/conventions.md §6). `add_to_plan` plans a recipe by title (or a catalog
dish by `ref`, copying it first) so automations and voice can fill the week.

The catalog services answer questions — for automations and for Nestor, which
can call them once they are on its "auto" list: `suggest` ("what should we eat
tonight?", one AI call, word matching without AI), `random_country` (a cuisine
to try, with a few of its dishes) and `search_catalog`. Their responses are
kept short and flat, because a language model reads them.
"""

from __future__ import annotations

import random
from datetime import timedelta
from typing import Any

import voluptuous as vol

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util

from .catalog import CatalogManager
from .catalog_index import SOURCE_MEALDB, SOURCE_MINE, SOURCE_WIKIDATA, SOURCES
from .const import (
    DATA_CATALOG,
    DATA_MANAGER,
    DOMAIN,
    SHOPPING_DOMAIN,
    SHOPPING_SERVICE_ADD_ITEMS,
    SUGGEST_TEXT_MAX,
)
from .countries import COUNTRY_NAMES, country_code
from .manager import MealManager

SERVICE_EXPORT_TO_SHOPPING = "export_to_shopping"
SERVICE_ADD_TO_PLAN = "add_to_plan"
SERVICE_SUGGEST = "suggest"
SERVICE_RANDOM_COUNTRY = "random_country"
SERVICE_SEARCH_CATALOG = "search_catalog"
SERVICE_ADD_RECIPE = "add_recipe"
_SERVICES = (
    SERVICE_EXPORT_TO_SHOPPING,
    SERVICE_ADD_TO_PLAN,
    SERVICE_SUGGEST,
    SERVICE_RANDOM_COUNTRY,
    SERVICE_SEARCH_CATALOG,
    SERVICE_ADD_RECIPE,
)

_ADD_RECIPE_SCHEMA = vol.Schema(
    {
        vol.Required("title"): cv.string,
        vol.Optional("description"): cv.string,
        vol.Optional("servings"): vol.Coerce(int),
        vol.Optional("prep_minutes"): vol.Coerce(int),
        vol.Optional("cook_minutes"): vol.Coerce(int),
        vol.Optional("tags"): vol.All(cv.ensure_list, [cv.string]),
        # Each: {name, quantity?, unit?, category?, optional?}
        vol.Optional("ingredients"): vol.All(cv.ensure_list, [dict]),
        vol.Optional("steps"): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional("source_url"): cv.string,
    }
)
SEARCH_LIMIT_MAX = 25

DEFAULT_LIST_NAME = "Ten tydzień"

_EXPORT_SCHEMA = vol.Schema(
    {
        vol.Optional("start_date"): cv.string,  # YYYY-MM-DD; default today
        vol.Optional("end_date"): cv.string,  # YYYY-MM-DD; default start + 6
        vol.Optional("list"): cv.string,  # sub-list name; default "Ten tydzień"
        # Aggregate line keys ("name|unit") to leave out — what you already have.
        vol.Optional("exclude"): vol.All(cv.ensure_list, [cv.string]),
    }
)

_ADD_TO_PLAN_SCHEMA = vol.All(
    vol.Schema(
        {
            vol.Required("date"): cv.string,
            vol.Required("slot"): cv.string,
            vol.Optional("recipe"): cv.string,  # recipe title, case-insensitive
            # A ref from suggest / search_catalog: "mealdb:52772", "mine:<id>".
            vol.Optional("ref"): cv.string,
            vol.Optional("servings"): cv.positive_int,
        }
    ),
    cv.has_at_least_one_key("recipe", "ref"),
)

# Countries as ISO codes or names in English or Polish ("IT", "Italy", "Włochy").
_COUNTRIES = vol.All(cv.ensure_list, [cv.string])

_SUGGEST_SCHEMA = vol.Schema(
    {
        vol.Required("text"): vol.All(cv.string, vol.Length(min=1, max=SUGGEST_TEXT_MAX)),
        vol.Optional("include_ideas", default=False): cv.boolean,
        vol.Optional("countries"): _COUNTRIES,
        vol.Optional("max_minutes"): cv.positive_int,
    }
)

_RANDOM_COUNTRY_SCHEMA = vol.Schema(
    {
        vol.Optional("only_full_recipes", default=True): cv.boolean,
        vol.Optional("dishes", default=5): vol.All(vol.Coerce(int), vol.Range(min=1, max=10)),
    }
)

_SEARCH_SCHEMA = vol.Schema(
    {
        vol.Optional("query", default=""): cv.string,
        vol.Optional("countries"): _COUNTRIES,
        vol.Optional("tags"): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional("sources"): vol.All(cv.ensure_list, [vol.In(SOURCES)]),
        vol.Optional("max_minutes"): cv.positive_int,
        vol.Optional("limit", default=10): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=SEARCH_LIMIT_MAX)
        ),
    }
)

_KIND = {SOURCE_MINE: "own recipe", SOURCE_MEALDB: "catalog recipe", SOURCE_WIKIDATA: "idea (no recipe)"}


def _manager(hass: HomeAssistant) -> MealManager:
    return hass.data[DOMAIN][DATA_MANAGER]


def _catalog(hass: HomeAssistant) -> CatalogManager:
    return hass.data[DOMAIN][DATA_CATALOG]


def _country_codes(values: list[str] | None) -> list[str]:
    """Codes or names -> ISO codes; an unknown name is an error, not a silent drop."""
    codes: list[str] = []
    for value in values or []:
        code = country_code(value)
        if not code:
            raise ServiceValidationError(f"nieznany kraj: {value!r}")
        codes.append(code)
    return codes


def _dish(item: dict[str, Any]) -> dict[str, Any]:
    """A search summary -> what a voice assistant needs to talk about a dish."""
    out: dict[str, Any] = {
        "ref": item["ref"],
        "title": item["title"],
        "kind": _KIND.get(item["source"], item["source"]),
        "countries": [COUNTRY_NAMES.get(code, code) for code in item.get("countries", [])],
    }
    if item.get("title_en"):
        out["title_en"] = item["title_en"]
    if item.get("minutes"):
        out["minutes"] = item["minutes"]
        if item.get("minutes_est"):
            out["minutes_estimated"] = True
    if item.get("reason"):
        out["reason"] = item["reason"]
    return out


def _catalog_note(catalog: CatalogManager) -> str:
    """Say so when answers can only come from own recipes (catalog not downloaded)."""
    catalog.async_ensure()
    status = catalog.status()
    if any(s["refreshing"] and not s["count"] for s in status["sources"].values()):
        return "The recipe catalog is downloading for the first time; only own recipes are searched yet."
    return ""


@callback
def async_register_services(hass: HomeAssistant) -> None:
    async def _export_to_shopping(call: ServiceCall) -> ServiceResponse:
        manager = _manager(hass)
        today = dt_util.now().date()
        start = call.data.get("start_date") or today.isoformat()
        end = call.data.get("end_date")
        if not end:
            start_day = dt_util.parse_date(start)
            if start_day is None:
                raise HomeAssistantError(f"nieprawidłowa data początkowa: {start!r}")
            end = (start_day + timedelta(days=6)).isoformat()
        list_name = call.data.get("list") or DEFAULT_LIST_NAME

        try:
            aggregated = manager.aggregate(start, end)
        except (KeyError, ValueError) as err:
            raise HomeAssistantError(str(err)) from err

        excluded = {str(k).strip().casefold() for k in call.data.get("exclude", [])}
        aggregated = [line for line in aggregated if line["key"] not in excluded]
        if not aggregated:
            return {"list_id": None, "item_ids": [], "item_count": 0}

        if not hass.services.has_service(SHOPPING_DOMAIN, SHOPPING_SERVICE_ADD_ITEMS):
            raise HomeAssistantError(
                "Integracja Zakupy (family_shopping) nie jest wczytana — skonfiguruj ją "
                "przed eksportem planu posiłków na listę zakupów."
            )

        items = [
            {
                "name": line["name"],
                "quantity": str(line["quantity"]),
                "unit": line["unit"],
                "category": line["category"],
                # family_shopping stores `source` as the item note.
                "source": ", ".join(f"meal:{title}" for title in line["sources"]),
            }
            for line in aggregated
        ]
        response = await hass.services.async_call(
            SHOPPING_DOMAIN,
            SHOPPING_SERVICE_ADD_ITEMS,
            {"list": list_name, "items": items},
            blocking=True,
            return_response=True,
        )
        response = response or {}
        item_ids = list(response.get("item_ids", []))
        return {
            "list_id": response.get("list_id"),
            "item_ids": item_ids,
            "item_count": len(item_ids),
        }

    async def _add_to_plan(call: ServiceCall) -> ServiceResponse:
        manager = _manager(hass)
        if ref := call.data.get("ref"):
            # A catalog dish becomes an own recipe first (or reuses its copy).
            try:
                adopted = await _catalog(hass).async_adopt(ref)
                recipe_id = adopted["recipe_id"]
                entry_id = manager.set_plan(
                    call.data["date"], call.data["slot"], recipe_id, call.data.get("servings")
                )
            except (KeyError, ValueError) as err:
                # An unknown ref, a Wikidata idea, a bad date or slot: the caller's input.
                raise ServiceValidationError(str(err.args[0] if err.args else err)) from err
            recipe = manager.data.recipes[recipe_id]
            return {
                "entry_id": entry_id,
                "recipe_id": recipe_id,
                "recipe": recipe.title,
                "copied_from_catalog": adopted["created"],
                "warnings": adopted["warnings"],
            }
        try:
            entry_id = manager.add_to_plan_by_title(
                call.data["date"],
                call.data["slot"],
                call.data["recipe"],
                call.data.get("servings"),
            )
        except (KeyError, ValueError) as err:
            raise ServiceValidationError(str(err)) from err
        return {"entry_id": entry_id}

    async def _suggest(call: ServiceCall) -> ServiceResponse:
        catalog = _catalog(hass)
        note = _catalog_note(catalog)
        result = await catalog.async_suggest(
            call.data["text"].strip(),
            include_ideas=call.data["include_ideas"],
            countries=_country_codes(call.data.get("countries")),
            max_minutes=call.data.get("max_minutes"),
        )
        return {
            "dishes": [_dish(item) for item in result["items"]],
            "picked_by": "ai" if result["used_ai"] else "word matching",
            "note": " ".join(n for n in (result["notice"], note) if n),
        }

    async def _random_country(call: ServiceCall) -> ServiceResponse:
        catalog = _catalog(hass)
        note = _catalog_note(catalog)
        sources = [SOURCE_MINE, SOURCE_MEALDB] if call.data["only_full_recipes"] else []
        counts = catalog.search(sources=sources, limit=0)["facets"]["country"]
        pool = [code for code, n in counts.items() if n > 0]
        if not pool:
            raise HomeAssistantError(
                note or "Żaden kraj nie ma jeszcze dań — katalog jest pusty."
            )
        code = random.choice(pool)
        res = catalog.search(
            countries=[code],
            sources=sources,
            sort="random",
            seed=random.randrange(2**31),
            limit=call.data["dishes"],
        )
        return {
            "country": COUNTRY_NAMES.get(code, code),
            "country_code": code,
            "dish_count": res["total"],
            "dishes": [_dish(item) for item in res["items"]],
            "note": note,
        }

    async def _search_catalog(call: ServiceCall) -> ServiceResponse:
        catalog = _catalog(hass)
        note = _catalog_note(catalog)
        res = catalog.search(
            query=call.data["query"],
            countries=_country_codes(call.data.get("countries")),
            tags=call.data.get("tags") or [],
            sources=call.data.get("sources") or [],
            max_minutes=call.data.get("max_minutes"),
            limit=call.data["limit"],
        )
        return {
            "total": res["total"],
            "dishes": [_dish(item) for item in res["items"]],
            "note": note,
        }

    async def _add_recipe(call: ServiceCall) -> ServiceResponse:
        fields = dict(call.data)
        title = fields.pop("title")
        try:
            recipe_id = _manager(hass).add_recipe(title, **fields)
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err
        return {"recipe_id": recipe_id}

    hass.services.async_register(
        DOMAIN,
        SERVICE_ADD_RECIPE,
        _add_recipe,
        schema=_ADD_RECIPE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT_TO_SHOPPING,
        _export_to_shopping,
        schema=_EXPORT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADD_TO_PLAN,
        _add_to_plan,
        schema=_ADD_TO_PLAN_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    # Questions, not actions: response only, so callers (Nestor among them)
    # always get the answer back.
    for name, handler, schema in (
        (SERVICE_SUGGEST, _suggest, _SUGGEST_SCHEMA),
        (SERVICE_RANDOM_COUNTRY, _random_country, _RANDOM_COUNTRY_SCHEMA),
        (SERVICE_SEARCH_CATALOG, _search_catalog, _SEARCH_SCHEMA),
    ):
        hass.services.async_register(
            DOMAIN, name, handler, schema=schema, supports_response=SupportsResponse.ONLY
        )


@callback
def async_unregister_services(hass: HomeAssistant) -> None:
    for name in _SERVICES:
        hass.services.async_remove(DOMAIN, name)

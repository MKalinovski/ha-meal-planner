"""Public services — the automatable / cross-integration contract.

`export_to_shopping` aggregates every ingredient the planned meals need for a
date range and pushes them onto a shopping sub-list by calling the
family_shopping.add_items service (services only — no cross-imports, per
docs/conventions.md §6). `add_to_plan` plans a recipe by title so automations
and voice can fill the week.
"""

from __future__ import annotations

from datetime import timedelta

import voluptuous as vol

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util

from .const import (
    DATA_MANAGER,
    DOMAIN,
    SHOPPING_DOMAIN,
    SHOPPING_SERVICE_ADD_ITEMS,
)
from .manager import MealManager

SERVICE_EXPORT_TO_SHOPPING = "export_to_shopping"
SERVICE_ADD_TO_PLAN = "add_to_plan"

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

_ADD_TO_PLAN_SCHEMA = vol.Schema(
    {
        vol.Required("date"): cv.string,
        vol.Required("slot"): cv.string,
        vol.Required("recipe"): cv.string,  # recipe title, case-insensitive
        vol.Optional("servings"): cv.positive_int,
    }
)


def _manager(hass: HomeAssistant) -> MealManager:
    return hass.data[DOMAIN][DATA_MANAGER]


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
        try:
            entry_id = _manager(hass).add_to_plan_by_title(
                call.data["date"],
                call.data["slot"],
                call.data["recipe"],
                call.data.get("servings"),
            )
        except (KeyError, ValueError) as err:
            raise HomeAssistantError(str(err)) from err
        return {"entry_id": entry_id}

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


@callback
def async_unregister_services(hass: HomeAssistant) -> None:
    hass.services.async_remove(DOMAIN, SERVICE_EXPORT_TO_SHOPPING)
    hass.services.async_remove(DOMAIN, SERVICE_ADD_TO_PLAN)

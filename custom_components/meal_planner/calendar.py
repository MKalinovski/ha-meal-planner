"""Calendar — the meal plan as native HA calendar events.

`calendar.meal_plan` exposes every plan entry as an all-day event
("dinner: Spaghetti Bolognese"), which makes the plan glanceable in HA's
calendar dashboards and lets automations trigger on "dinner tonight".
"""

from __future__ import annotations

from datetime import date as date_cls, datetime, timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import DATA_MANAGER, DOMAIN, SIGNAL_UPDATE, SLOT_LABELS
from .manager import MealManager
from .models import PlanEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    manager: MealManager = hass.data[DOMAIN][DATA_MANAGER]
    async_add_entities([MealPlanCalendar(manager)])


class MealPlanCalendar(CalendarEntity):
    # No device, so an explicit name -> entity_id calendar.meal_plan.
    _attr_has_entity_name = False
    _attr_name = "Plan posiłków"
    _attr_icon = "mdi:silverware-fork-knife"
    _attr_should_poll = False

    def __init__(self, manager: MealManager) -> None:
        self._manager = manager
        self._attr_unique_id = f"{DOMAIN}_plan"

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_UPDATE, self._handle_update)
        )

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    def _to_event(self, entry: PlanEntry) -> CalendarEvent:
        recipe = self._manager.data.recipes.get(entry.recipe_id)
        title = recipe.title if recipe else "(usunięty przepis)"
        day = date_cls.fromisoformat(entry.date)
        return CalendarEvent(
            summary=f"{SLOT_LABELS.get(entry.slot, entry.slot)}: {title}",
            start=day,  # all-day event: date start, exclusive date end
            end=day + timedelta(days=1),
            description=recipe.description if recipe else "",
            uid=entry.id,
        )

    @property
    def event(self) -> CalendarEvent | None:
        """Today's (or the next upcoming) planned meal."""
        today = dt_util.now().date()
        for entry in self._manager.plan_entries_sorted():
            if date_cls.fromisoformat(entry.date) >= today:
                return self._to_event(entry)
        return None

    async def async_get_events(
        self,
        hass: HomeAssistant,
        start_date: datetime,
        end_date: datetime,
    ) -> list[CalendarEvent]:
        """All plan entries overlapping [start_date, end_date)."""
        events: list[CalendarEvent] = []
        for entry in self._manager.plan_entries_sorted():
            day = date_cls.fromisoformat(entry.date)
            event_start = dt_util.start_of_local_day(day)
            event_end = event_start + timedelta(days=1)
            if event_start < end_date and event_end > start_date:
                events.append(self._to_event(entry))
        return events

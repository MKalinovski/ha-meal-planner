"""Sensors — a glanceable count that also drives user automations/notifications.

`sensor.meal_planner_planned_this_week` = number of plan entries in the next
7 days (today..today+6). Updates live off the same dispatcher signal the
WebSocket subscription uses.
"""

from __future__ import annotations

from datetime import timedelta

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import DATA_MANAGER, DOMAIN, SIGNAL_UPDATE
from .manager import MealManager


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    manager: MealManager = hass.data[DOMAIN][DATA_MANAGER]
    async_add_entities([PlannedThisWeekSensor(manager)])


class PlannedThisWeekSensor(SensorEntity):
    # No device, so an explicit name -> sensor.meal_planner_planned_this_week.
    _attr_has_entity_name = False
    _attr_name = "Posiłki zaplanowane w tym tygodniu"
    _attr_icon = "mdi:silverware-fork-knife"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_should_poll = False

    def __init__(self, manager: MealManager) -> None:
        self._manager = manager
        self._attr_unique_id = f"{DOMAIN}_planned_this_week"

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_UPDATE, self._handle_update)
        )

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> int:
        today = dt_util.now().date()
        return len(self._manager.plan_entries_between(today, today + timedelta(days=6)))

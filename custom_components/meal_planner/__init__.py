from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .catalog import CatalogManager
from .const import DATA_CATALOG, DATA_MANAGER, DOMAIN
from .frontend import async_register_frontend, async_unregister_frontend
from .manager import MealManager
from .media import async_register_media_views
from .services import async_register_services, async_unregister_services
from .websocket import async_register_websockets

PLATFORMS = ["calendar", "sensor"]

# HTTP views can't be unregistered, so only ever add them once per process.
_VIEWS_REGISTERED = f"{DOMAIN}_views_registered"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    manager = MealManager(hass)
    await manager.async_load()

    # Loads whatever catalog is already on disk; downloads nothing until first use.
    catalog = CatalogManager(hass, manager)
    await catalog.async_load()

    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][DATA_MANAGER] = manager
    hass.data[DOMAIN][DATA_CATALOG] = catalog
    catalog.async_start()

    async_register_websockets(hass)
    async_register_services(hass)
    if not hass.data.get(_VIEWS_REGISTERED):
        async_register_media_views(hass)
        hass.data[_VIEWS_REGISTERED] = True
    await async_register_frontend(hass)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        hass.data[DOMAIN][DATA_CATALOG].async_stop()
        async_unregister_services(hass)
        async_unregister_frontend(hass)
        hass.data.pop(DOMAIN, None)
    return unloaded

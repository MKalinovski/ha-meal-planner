"""Serve the built JS bundle and register the sidebar panel + Lovelace card.

This is the reusable pattern for every integration in the suite:
  * serve the bundled ESM from inside the component package,
  * expose the custom card on all dashboards via `add_extra_js_url`,
  * register a sidebar panel that renders the panel custom element.
"""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import (
    DOMAIN,
    FRONTEND_SCRIPT,
    FRONTEND_URL_BASE,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    WORLD_MAP_FILE,
)

# Static-path + extra-JS registration is process-global and can't be undone, so
# do it once per HA process regardless of reloads.
_STATIC_REGISTERED = f"{DOMAIN}_static_registered"


def _bundle_version(js_path: Path) -> str:
    """Short content hash of the built bundle. Runs in the executor (does I/O)."""
    try:
        return hashlib.sha256(js_path.read_bytes()).hexdigest()[:12]
    except OSError:
        return "0"


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Serve the bundle and register the panel. Safe to call on every setup."""
    js_url = f"{FRONTEND_URL_BASE}/{FRONTEND_SCRIPT}"
    js_path = Path(__file__).parent / "frontend" / FRONTEND_SCRIPT
    # The Odkrywaj world map: pre-projected country paths, fetched by the panel on
    # first use (built by frontend/build-world.mjs). The panel asks for it with the
    # bundle's ?v=, so long cache headers are safe.
    world_url = f"{FRONTEND_URL_BASE}/{WORLD_MAP_FILE}"
    world_path = Path(__file__).parent / "frontend" / WORLD_MAP_FILE

    # Browsers cache an ES module by URL, so a rebuilt bundle would keep serving
    # the old panel until a hard reload. Hang the content hash off the URL: the
    # query string doesn't affect routing, but it does bust the cache on change.
    version = await hass.async_add_executor_job(_bundle_version, js_path)
    versioned_url = f"{js_url}?v={version}"

    if not hass.data.get(_STATIC_REGISTERED):
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(js_url, str(js_path), False),
                StaticPathConfig(world_url, str(world_path), True),
            ]
        )
        # Load the module on all dashboards so the custom card element is defined.
        frontend.add_extra_js_url(hass, versioned_url)
        hass.data[_STATIC_REGISTERED] = True

    # Register the sidebar panel. Raises ValueError if already registered
    # (e.g. after an entry reload) — that's fine, the existing panel stands.
    try:
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            module_url=versioned_url,
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            require_admin=False,
            config={},
            embed_iframe=False,
        )
    except ValueError:
        pass


def async_unregister_frontend(hass: HomeAssistant) -> None:
    """Remove the sidebar panel on unload. The served bundle stays available."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH)

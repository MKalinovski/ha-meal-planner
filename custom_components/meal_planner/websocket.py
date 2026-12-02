"""WebSocket API — the frontend<->backend contract.

`subscribe` streams the full state to a client and re-pushes it on every change
(so every open panel/card stays in sync live). The mutation commands change the
store; the resulting update signal fans out to all subscribers, so mutations
don't need to return state themselves. `aggregate` is a read: it returns the
merged shopping lines for a date range without touching the store. `sign_media`
turns stored photo paths into signed URLs a plain `<img>` tag can load.
`import_url` reads a recipe off a website and returns it as an unsaved draft.

The `catalog_*` commands front the recipe catalog (catalog.py): a paged,
faceted search over own recipes + TheMealDB + Wikidata, the full record behind
a result, and the download status. The catalog is never part of the
`subscribe` snapshot — it's megabytes — so the panel queries it per page.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .catalog import REMOTE_SOURCES, CatalogManager
from .catalog_index import SOURCES
from .const import (
    CATALOG_PAGE_DEFAULT,
    CATALOG_PAGE_MAX,
    DATA_CATALOG,
    DATA_MANAGER,
    DOMAIN,
    MEDIA_URL_BASE,
    SIGNAL_CATALOG_UPDATE,
    SIGNAL_UPDATE,
    SIGNED_URL_TTL,
    SUGGEST_TEXT_MAX,
)
from .manager import MealManager
from .media import async_remove_media
from .recipe_import import async_import_recipe

_WS_REGISTERED = f"{DOMAIN}_ws_registered"

# Loose voluptuous shapes; the manager does the real normalization/validation.
_INGREDIENTS = [dict]
_STEPS = [str]
_TAGS = [str]
_PHOTOS = [str]


@callback
def async_register_websockets(hass: HomeAssistant) -> None:
    if hass.data.get(_WS_REGISTERED):
        return
    for handler in (
        ws_subscribe,
        ws_add_recipe,
        ws_update_recipe,
        ws_delete_recipe,
        ws_set_plan,
        ws_remove_plan,
        ws_aggregate,
        ws_sign_media,
        ws_add_tag,
        ws_update_tag,
        ws_delete_tag,
        ws_import_url,
        ws_catalog_search,
        ws_catalog_get,
        ws_catalog_status,
        ws_catalog_refresh,
        ws_catalog_subscribe,
        ws_catalog_adopt,
        ws_catalog_suggest,
        ws_catalog_idea_recipe,
        ws_catalog_translate,
    ):
        websocket_api.async_register_command(hass, handler)
    hass.data[_WS_REGISTERED] = True


def _manager(hass: HomeAssistant) -> MealManager:
    return hass.data[DOMAIN][DATA_MANAGER]


def _catalog(hass: HomeAssistant) -> CatalogManager:
    return hass.data[DOMAIN][DATA_CATALOG]


def _ok(
    connection: websocket_api.ActiveConnection, msg: dict[str, Any], **extra: Any
) -> None:
    connection.send_result(msg["id"], extra or None)


@callback
def _cleanup(hass: HomeAssistant, paths: list[str]) -> None:
    """Delete now-orphaned photo files off the event loop."""
    if paths:
        hass.async_create_task(async_remove_media(hass, paths))


def _guarded(func):
    """Turn manager KeyError/ValueError into a WS error instead of a crash."""

    @callback
    def wrapper(
        hass: HomeAssistant,
        connection: websocket_api.ActiveConnection,
        msg: dict[str, Any],
    ) -> None:
        try:
            func(hass, connection, msg)
        except (KeyError, ValueError) as err:
            # str(KeyError) re-quotes its argument ("\"unknown tag: 'x'\""), and
            # these messages are shown to the user verbatim.
            reason = err.args[0] if isinstance(err, KeyError) and err.args else str(err)
            connection.send_error(
                msg["id"], websocket_api.const.ERR_INVALID_FORMAT, str(reason)
            )

    return wrapper


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    manager = _manager(hass)

    @callback
    def _push() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"state": manager.get_state()})
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_UPDATE, _push
    )
    connection.send_result(msg["id"])
    _push()  # initial snapshot


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_recipe",
        vol.Required("title"): str,
        vol.Optional("description"): str,
        vol.Optional("tags"): _TAGS,
        vol.Optional("servings"): int,
        vol.Optional("prep_minutes"): int,
        vol.Optional("cook_minutes"): int,
        vol.Optional("ingredients"): _INGREDIENTS,
        vol.Optional("steps"): _STEPS,
        vol.Optional("nutrition"): dict,
        vol.Optional("photos"): _PHOTOS,
        vol.Optional("source_url"): str,
        vol.Optional("country"): str,
        vol.Optional("origin"): dict,
    }
)
@_guarded
def ws_add_recipe(hass, connection, msg):
    fields = {k: v for k, v in msg.items() if k not in ("id", "type", "title")}
    recipe_id = _manager(hass).add_recipe(msg["title"], **fields)
    _ok(connection, msg, recipe_id=recipe_id)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_recipe",
        vol.Required("recipe_id"): str,
        vol.Optional("title"): str,
        vol.Optional("description"): str,
        vol.Optional("tags"): _TAGS,
        vol.Optional("servings"): int,
        vol.Optional("prep_minutes"): int,
        vol.Optional("cook_minutes"): int,
        vol.Optional("ingredients"): _INGREDIENTS,
        vol.Optional("steps"): _STEPS,
        vol.Optional("nutrition"): dict,
        vol.Optional("photos"): _PHOTOS,
        vol.Optional("source_url"): str,
        vol.Optional("country"): str,
        vol.Optional("origin"): dict,
    }
)
@_guarded
def ws_update_recipe(hass, connection, msg):
    manager = _manager(hass)
    recipe_id = msg["recipe_id"]
    fields = {k: v for k, v in msg.items() if k not in ("id", "type", "recipe_id")}

    before = list(manager.data.recipes[recipe_id].photos) if recipe_id in manager.data.recipes else []
    manager.update_recipe(recipe_id, **fields)

    # A photo dropped from the gallery leaves its file behind; delete it.
    if "photos" in fields:
        kept = set(manager.data.recipes[recipe_id].photos)
        _cleanup(hass, [p for p in before if p not in kept])

    _ok(connection, msg)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/delete_recipe", vol.Required("recipe_id"): str}
)
@_guarded
def ws_delete_recipe(hass, connection, msg):
    orphaned = _manager(hass).delete_recipe(msg["recipe_id"])
    _cleanup(hass, orphaned)
    _ok(connection, msg)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_plan",
        vol.Required("date"): str,
        vol.Required("slot"): str,
        vol.Required("recipe_id"): str,
        vol.Optional("servings"): int,
    }
)
@_guarded
def ws_set_plan(hass, connection, msg):
    entry_id = _manager(hass).set_plan(
        msg["date"], msg["slot"], msg["recipe_id"], msg.get("servings")
    )
    _ok(connection, msg, entry_id=entry_id)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/remove_plan", vol.Required("entry_id"): str}
)
@_guarded
def ws_remove_plan(hass, connection, msg):
    _manager(hass).remove_plan(msg["entry_id"])
    _ok(connection, msg)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/aggregate",
        vol.Required("start_date"): str,
        vol.Required("end_date"): str,
    }
)
@_guarded
def ws_aggregate(hass, connection, msg):
    items = _manager(hass).aggregate(msg["start_date"], msg["end_date"])
    _ok(connection, msg, items=items)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_tag",
        vol.Required("name"): str,
        vol.Optional("color"): str,
    }
)
@_guarded
def ws_add_tag(hass, connection, msg):
    _manager(hass).add_tag(msg["name"], msg.get("color", ""))
    _ok(connection, msg)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_tag",
        vol.Required("name"): str,
        vol.Optional("new_name"): str,
        vol.Optional("color"): str,
    }
)
@_guarded
def ws_update_tag(hass, connection, msg):
    _manager(hass).update_tag(msg["name"], msg.get("new_name"), msg.get("color"))
    _ok(connection, msg)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/delete_tag", vol.Required("name"): str}
)
@_guarded
def ws_delete_tag(hass, connection, msg):
    _manager(hass).delete_tag(msg["name"])
    _ok(connection, msg)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/import_url",
        vol.Required("url"): str,
        vol.Optional("use_ai", default=True): bool,
        vol.Optional("ai_entity_id"): str,
    }
)
@websocket_api.async_response
async def ws_import_url(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Read a recipe off a URL and return it as an unsaved draft.

    Deliberately does not touch the store: the panel prefills its editor with
    the draft so the user reviews a scrape before it becomes a recipe. Any photo
    it downloads is stored immediately, so abandoning the editor orphans a file
    — exactly as abandoning it after a manual upload does.
    """
    manager = _manager(hass)
    try:
        result = await async_import_recipe(
            hass,
            msg["url"],
            use_ai=msg["use_ai"],
            ai_entity_id=msg.get("ai_entity_id"),
            known_tags=[tag.name for tag in manager.data.tags],
        )
    except (HomeAssistantError, ValueError) as err:
        connection.send_error(msg["id"], "import_failed", str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/sign_media", vol.Required("paths"): _PHOTOS}
)
@callback
def ws_sign_media(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Sign stored photo paths so `<img src>` can load them without a token.

    Paths outside our media view are ignored rather than signed — signing is a
    capability grant, and it should only ever cover this integration's photos.
    """
    urls = {
        path: async_sign_path(
            hass,
            path,
            SIGNED_URL_TTL,
            refresh_token_id=connection.refresh_token_id,
        )
        for path in msg["paths"]
        if path.startswith(f"{MEDIA_URL_BASE}/")
    }
    connection.send_result(msg["id"], {"urls": urls})


# ---------------------------------------------------------------------------
# Recipe catalog
# ---------------------------------------------------------------------------

_SEARCH_PARAMS = (
    "query",
    "countries",
    "tags",
    "sources",
    "include",
    "exclude",
    "sort",
    "seed",
    "offset",
    "limit",
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/catalog_search",
        vol.Optional("query", default=""): str,
        vol.Optional("countries", default=[]): [str],
        vol.Optional("tags", default=[]): [str],
        vol.Optional("sources", default=[]): [vol.In(SOURCES)],
        vol.Optional("include", default=[]): [str],
        vol.Optional("exclude", default=[]): [str],
        vol.Optional("max_minutes"): vol.All(int, vol.Range(min=1)),
        vol.Optional("sort", default="default"): vol.In(("default", "title", "random")),
        vol.Optional("seed", default=0): int,
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
        vol.Optional("limit", default=CATALOG_PAGE_DEFAULT): vol.All(
            int, vol.Range(min=0, max=CATALOG_PAGE_MAX)
        ),
    }
)
@callback
def ws_catalog_search(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """One page of own recipes + catalog, with facets for the map and chips.

    The first search ever is what starts the catalog download; until it lands
    the results hold only the user's own recipes, and `status` says so.
    """
    catalog = _catalog(hass)
    catalog.async_ensure()
    result = catalog.search(
        **{key: msg[key] for key in _SEARCH_PARAMS},
        max_minutes=msg.get("max_minutes"),
    )
    connection.send_result(msg["id"], {**result, "status": catalog.status()})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/catalog_get", vol.Required("ref"): str}
)
@callback
def ws_catalog_get(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """The full record behind a search result: method, ingredient lines, links."""
    try:
        record = _catalog(hass).get(msg["ref"])
    except KeyError as err:
        connection.send_error(
            msg["id"], websocket_api.const.ERR_NOT_FOUND, str(err.args[0] if err.args else err)
        )
        return
    connection.send_result(msg["id"], record)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/catalog_status"})
@callback
def ws_catalog_status(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    connection.send_result(msg["id"], _catalog(hass).status())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/catalog_refresh",
        vol.Optional("force", default=True): bool,
        vol.Optional("sources"): [vol.In(REMOTE_SOURCES)],
    }
)
@callback
def ws_catalog_refresh(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Start a refresh in the background; `started` is False if one is running."""
    catalog = _catalog(hass)
    started = catalog.async_schedule_refresh(
        force=msg["force"], sources=msg.get("sources")
    )
    connection.send_result(msg["id"], {"started": started, "status": catalog.status()})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/catalog_subscribe"})
@callback
def ws_catalog_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Push the catalog status on every change (download progress, new data)."""
    catalog = _catalog(hass)

    @callback
    def _push() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"status": catalog.status()})
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_CATALOG_UPDATE, _push
    )
    connection.send_result(msg["id"])
    _push()


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/catalog_adopt",
        vol.Required("ref"): str,
        vol.Optional("use_ai", default=True): bool,
    }
)
@websocket_api.async_response
async def ws_catalog_adopt(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Copy a catalog recipe into the user's own (or find the earlier copy).

    The panel follows it with `set_plan`: only own recipes can be planned,
    because the plan and the shopping export need `recipe_id` and categorized
    ingredient lines.
    """
    try:
        result = await _catalog(hass).async_adopt(msg["ref"], use_ai=msg["use_ai"])
    except KeyError as err:
        connection.send_error(
            msg["id"], websocket_api.const.ERR_NOT_FOUND, str(err.args[0] if err.args else err)
        )
        return
    except ValueError as err:
        connection.send_error(msg["id"], "not_a_recipe", str(err))
        return
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "adopt_failed", str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/catalog_suggest",
        vol.Required("text"): vol.All(str, vol.Length(min=1, max=SUGGEST_TEXT_MAX)),
        vol.Optional("include_ideas", default=False): bool,
        vol.Optional("countries", default=[]): [str],
        vol.Optional("tags", default=[]): [str],
        vol.Optional("sources", default=[]): [vol.In(SOURCES)],
        vol.Optional("include", default=[]): [str],
        vol.Optional("exclude", default=[]): [str],
        vol.Optional("max_minutes"): vol.All(int, vol.Range(min=1)),
    }
)
@websocket_api.async_response
async def ws_catalog_suggest(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """"Na co masz ochotę?": up to 5 dishes for a sentence, within the filters.

    One ai_task call; without AI (or when it fails) the best word matches
    stand in, and `notice` says why. Never an error for a missing provider.
    """
    result = await _catalog(hass).async_suggest(
        msg["text"].strip(),
        include_ideas=msg["include_ideas"],
        countries=msg["countries"],
        tags=msg["tags"],
        sources=msg["sources"],
        include=msg["include"],
        exclude=msg["exclude"],
        max_minutes=msg.get("max_minutes"),
    )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/catalog_idea_recipe", vol.Required("ref"): str}
)
@websocket_api.async_response
async def ws_catalog_idea_recipe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """A recipe written by AI for a Wikidata idea — a draft, nothing saved."""
    try:
        result = await _catalog(hass).async_idea_recipe(msg["ref"])
    except KeyError as err:
        connection.send_error(
            msg["id"], websocket_api.const.ERR_NOT_FOUND, str(err.args[0] if err.args else err)
        )
        return
    except ValueError as err:
        connection.send_error(msg["id"], "not_an_idea", str(err))
        return
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "ai_failed", str(err))
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/catalog_translate",
        vol.Optional("reset", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_catalog_translate(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Translate the catalog titles now (skipping the back-off); `reset` starts over."""
    catalog = _catalog(hass)
    if msg["reset"]:
        await catalog.async_reset_translations()
    started = catalog.async_schedule_translate(force=True)
    connection.send_result(msg["id"], {"started": started, "status": catalog.status()})

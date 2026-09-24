"""Recipe photo storage — upload endpoint + authenticated media view.

Files live under `config/meal_planner/media/` and the store keeps only the
served path (conventions §4). Uploads are re-encoded to JPEG, which downscales
huge phone photos and drops EXIF (including GPS) as a side effect.

Both views require auth. The panel POSTs to the upload view with a bearer token,
and renders photos through a *signed* media URL (see `websocket.ws_sign_media`)
so a plain `<img src>` loads without one.
"""

from __future__ import annotations

import io
import logging
from pathlib import Path

from aiohttp import web

from homeassistant.components.http import HomeAssistantView, KEY_HASS
from homeassistant.core import HomeAssistant
from homeassistant.util.uuid import random_uuid_hex

from .const import (
    DOMAIN,
    IMAGE_MAX_EDGE,
    MAX_UPLOAD_BYTES,
    MEDIA_SUBDIR,
    MEDIA_URL_BASE,
    UPLOAD_URL,
)

_LOGGER = logging.getLogger(__name__)


def media_dir(hass: HomeAssistant) -> Path:
    return Path(hass.config.path(DOMAIN, MEDIA_SUBDIR))


def _resolve(hass: HomeAssistant, filename: str) -> Path | None:
    """Map a URL filename to a file inside the media dir, or None.

    Guards path traversal: the resolved file must sit directly in the media dir.
    """
    directory = media_dir(hass).resolve()
    candidate = (directory / filename).resolve()
    if candidate.parent != directory or not candidate.is_file():
        return None
    return candidate


def _encode(raw: bytes) -> bytes:
    """Re-encode to a bounded, EXIF-free JPEG. Raises ValueError if not an image."""
    from PIL import Image, ImageOps, UnidentifiedImageError

    try:
        with Image.open(io.BytesIO(raw)) as img:
            # Apply the EXIF orientation before we drop EXIF, or portrait photos
            # from phones come out sideways.
            img = ImageOps.exif_transpose(img)
            img = img.convert("RGB")
            img.thumbnail((IMAGE_MAX_EDGE, IMAGE_MAX_EDGE))
            out = io.BytesIO()
            # No `exif=` argument -> the metadata is not carried over.
            img.save(out, format="JPEG", quality=85, optimize=True)
    except UnidentifiedImageError as err:
        raise ValueError("the uploaded file is not a readable image") from err
    return out.getvalue()


def _store(hass: HomeAssistant, raw: bytes) -> str:
    """Encode and write one photo. Runs in the executor. Returns its served path."""
    directory = media_dir(hass)
    directory.mkdir(parents=True, exist_ok=True)
    encoded = _encode(raw)
    filename = f"{random_uuid_hex()}.jpg"
    (directory / filename).write_bytes(encoded)
    return f"{MEDIA_URL_BASE}/{filename}"


def _unlink(hass: HomeAssistant, paths: list[str]) -> None:
    """Delete media files by served path. Runs in the executor. Never raises."""
    for path in paths:
        target = _resolve(hass, Path(path).name)
        if target is None:
            continue
        try:
            target.unlink()
        except OSError:
            _LOGGER.warning("Could not delete recipe photo %s", target)


async def async_store_image(hass: HomeAssistant, raw: bytes) -> str:
    """Store raw image bytes as a recipe photo; return its served path.

    Same pipeline as an upload (bounded re-encode, EXIF dropped), for callers
    that already hold the bytes — the URL importer fetching a recipe's photo.
    Raises ValueError if the bytes aren't a readable image.
    """
    return await hass.async_add_executor_job(_store, hass, raw)


async def async_remove_media(hass: HomeAssistant, paths: list[str]) -> None:
    """Delete the files behind a list of served media paths."""
    own = [p for p in paths if str(p).startswith(f"{MEDIA_URL_BASE}/")]
    if own:
        await hass.async_add_executor_job(_unlink, hass, own)


class MealPlannerUploadView(HomeAssistantView):
    """POST a `file` multipart part; get back the served path to store."""

    url = UPLOAD_URL
    name = f"api:{DOMAIN}:upload"

    async def post(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app[KEY_HASS]

        declared = request.content_length or 0
        if declared > MAX_UPLOAD_BYTES:
            raise web.HTTPRequestEntityTooLarge(
                max_size=MAX_UPLOAD_BYTES, actual_size=declared
            )

        reader = await request.multipart()
        field = await reader.next()
        while field is not None and field.name != "file":
            field = await reader.next()
        if field is None:
            raise web.HTTPBadRequest(text="expected a multipart `file` part")

        # Stream the part so a lying Content-Length can't blow up memory.
        raw = bytearray()
        while chunk := await field.read_chunk():
            raw.extend(chunk)
            if len(raw) > MAX_UPLOAD_BYTES:
                raise web.HTTPRequestEntityTooLarge(
                    max_size=MAX_UPLOAD_BYTES, actual_size=len(raw)
                )
        if not raw:
            raise web.HTTPBadRequest(text="the uploaded file is empty")

        try:
            path = await hass.async_add_executor_job(_store, hass, bytes(raw))
        except ValueError as err:
            raise web.HTTPBadRequest(text=str(err)) from err

        return self.json({"path": path})


class MealPlannerMediaView(HomeAssistantView):
    """Serve a stored photo. Reached with a signed URL from the panel."""

    url = f"{MEDIA_URL_BASE}/{{filename}}"
    name = f"api:{DOMAIN}:media"

    async def get(self, request: web.Request, filename: str) -> web.FileResponse:
        hass: HomeAssistant = request.app[KEY_HASS]
        path = await hass.async_add_executor_job(_resolve, hass, filename)
        if path is None:
            raise web.HTTPNotFound
        return web.FileResponse(path)


def async_register_media_views(hass: HomeAssistant) -> None:
    hass.http.register_view(MealPlannerUploadView)
    hass.http.register_view(MealPlannerMediaView)

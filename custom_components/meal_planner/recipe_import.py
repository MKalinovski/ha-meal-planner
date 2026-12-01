"""Import a recipe from an arbitrary URL, without per-site scrapers.

Nearly every recipe site publishes its recipe as `schema.org/Recipe` structured
data, because Google needs it for rich results. That's the whole trick: read the
markup, not the layout. Two tiers cover the field:

  1. **JSON-LD** — a `<script type="application/ld+json">` block. Most sites.
  2. **Microdata** — `itemprop=` attributes. WordPress recipe plugins, and a lot
     of the Polish sites.

Neither needs AI, network calls beyond the page, or a single line of site-specific
code. What they *don't* give you is our shape: schema.org hands back
`"1 tbsp olive oil"` as one opaque string, while `Recipe.ingredients` wants
`{name, quantity, unit, category}` — and `category` has to line up with the
shopping categories or the `export_to_shopping` merge scatters. So:

  * `_parse_ingredient_line` splits quantity/unit/name deterministically. It
    handles metric, US cooking units, and their Polish names.
  * An optional `ai_task` pass refines that — mainly assigning `category`, which
    is semantic and no regex will ever get right. It sees only the ingredient
    lines, not the page, so it's a few hundred tokens.

Tier 3, when a page carries no markup at all, hands the stripped page text to
`ai_task`. Every AI step is optional and degrades to the deterministic result:
no AI entity configured means a slightly rougher import, never a failed one.

Some sites (Cloudflare pay-per-crawl, hard paywalls) refuse the fetch outright
with HTTP 402/403. No parsing strategy reaches those — the HTML never arrives.

Security: the URL is user-supplied and Home Assistant sits on the LAN, so
`_assert_public_url` resolves the host and refuses private/loopback/link-local
addresses, re-checking on **every** redirect hop. Responses are size-capped and
time-bounded.
"""

from __future__ import annotations

import ipaddress
import json
import logging
import re
import socket
from html import unescape
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urljoin, urlparse

import voluptuous as vol
from aiohttp import ClientError, ClientTimeout

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    AI_TEXT_MAX_CHARS,
    IMPORT_MAX_BYTES,
    IMPORT_MAX_REDIRECTS,
    IMPORT_TIMEOUT,
    IMPORT_USER_AGENT,
    INGREDIENT_CATEGORIES,
    MAX_UPLOAD_BYTES,
)
from .countries import cuisine_country
from .media import async_store_image

_LOGGER = logging.getLogger(__name__)

# Every source we can attribute a draft to, best first.
SOURCE_JSON_LD = "json-ld"
SOURCE_MICRODATA = "microdata"
SOURCE_AI = "ai"


# ---------------------------------------------------------------------------
# Fetching
# ---------------------------------------------------------------------------

_REDIRECT_STATUSES = frozenset({301, 302, 303, 307, 308})
_HTML_TYPES = ("text/html", "application/xhtml+xml")

# Sites behind Cloudflare pay-per-crawl answer 402; hard paywalls answer 403.
# Both mean "no HTML for you", and saying so beats a generic HTTP error.
_BLOCKED_STATUSES = frozenset({401, 402, 403, 451})


def _resolve_addresses(host: str, port: int) -> list[str]:
    """Resolve a hostname to every address it maps to. Runs in the executor."""
    try:
        infos = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)
    except socket.gaierror as err:
        raise HomeAssistantError(f"nie można rozwiązać adresu {host}") from err
    return [info[4][0] for info in infos]


async def _assert_public_url(hass: HomeAssistant, url: str) -> None:
    """Refuse anything that isn't a public http(s) endpoint.

    HA runs inside the LAN, so an unguarded fetch of a user-supplied URL is an
    SSRF handing out the router's admin page. Resolve first, then check every
    address the name maps to.

    This leaves a narrow DNS-rebinding window — the name could resolve again to
    a private address when aiohttp connects. Closing it properly means pinning
    the connection to a vetted IP; the exposure here is a blind fetch whose body
    only ever reaches the requesting (already authenticated) user.
    """
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise HomeAssistantError("można importować tylko adresy http:// i https://")
    if not parsed.hostname:
        raise HomeAssistantError(f"to nie jest poprawny adres: {url}")

    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    for address in await hass.async_add_executor_job(
        _resolve_addresses, parsed.hostname, port
    ):
        try:
            ip = ipaddress.ip_address(address)
        except ValueError:  # pragma: no cover - getaddrinfo returns valid IPs
            raise HomeAssistantError(f"nie można rozwiązać adresu {parsed.hostname}") from None
        if not ip.is_global or ip.is_multicast:
            raise HomeAssistantError(
                f"odmowa pobrania {parsed.hostname}: adres wskazuje na "
                f"niepubliczny adres {address}"
            )


async def _fetch(
    hass: HomeAssistant,
    url: str,
    *,
    accept: str,
    allowed_types: tuple[str, ...],
    max_bytes: int,
) -> tuple[bytes, str, str | None]:
    """Fetch a URL, following redirects by hand so each hop is re-validated.

    Returns `(body, final_url, charset)`.
    """
    session = async_get_clientsession(hass)
    headers = {
        "User-Agent": IMPORT_USER_AGENT,
        "Accept": accept,
        "Accept-Language": "*",
    }
    current = url

    for _ in range(IMPORT_MAX_REDIRECTS + 1):
        await _assert_public_url(hass, current)
        try:
            response = await session.get(
                current,
                headers=headers,
                allow_redirects=False,
                timeout=ClientTimeout(total=IMPORT_TIMEOUT),
            )
        except ClientError as err:
            raise HomeAssistantError(f"nie udało się pobrać {current}: {err}") from err
        except TimeoutError as err:
            raise HomeAssistantError(f"{current} nie odpowiedział na czas") from err

        async with response:
            if response.status in _REDIRECT_STATUSES and "location" in response.headers:
                current = urljoin(current, response.headers["location"])
                continue

            host = urlparse(current).netloc
            if response.status in _BLOCKED_STATUSES:
                raise HomeAssistantError(
                    f"{host} blokuje automatyczne pobieranie (HTTP {response.status}); "
                    "ten przepis trzeba wpisać ręcznie"
                )
            if response.status != 200:
                raise HomeAssistantError(f"{host} zwrócił HTTP {response.status}")

            content_type = (response.headers.get("content-type") or "").split(";")[0]
            if not content_type.strip().lower().startswith(allowed_types):
                raise HomeAssistantError(
                    f"{host} zwrócił {content_type or 'brak typu treści'}, "
                    "a nie stronę z przepisem"
                )

            charset = response.charset
            body = bytearray()
            async for chunk in response.content.iter_chunked(16384):
                body.extend(chunk)
                if len(body) > max_bytes:
                    raise HomeAssistantError(f"{host} wysłał więcej niż {max_bytes} bajtów")
            return bytes(body), current, charset

    raise HomeAssistantError(f"za dużo przekierowań, zaczynając od {url}")


_META_CHARSET_RE = re.compile(rb'charset=["\']?([\w-]+)', re.I)


def _decode(body: bytes, charset: str | None) -> str:
    """Decode a page body, trusting the header, then the meta tag, then UTF-8."""
    for candidate in (charset, _meta_charset(body), "utf-8"):
        if not candidate:
            continue
        try:
            return body.decode(candidate)
        except (LookupError, UnicodeDecodeError):
            continue
    return body.decode("utf-8", errors="replace")


def _meta_charset(body: bytes) -> str | None:
    match = _META_CHARSET_RE.search(body[:4096])
    return match.group(1).decode("ascii", errors="replace") if match else None


# ---------------------------------------------------------------------------
# Tier 1 — JSON-LD
# ---------------------------------------------------------------------------

_LD_RE = re.compile(
    r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
    re.DOTALL | re.IGNORECASE,
)
_CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def _walk(node: Any):
    """Yield every dict nested anywhere inside a JSON structure."""
    if isinstance(node, list):
        for item in node:
            yield from _walk(item)
    elif isinstance(node, dict):
        yield node
        for value in node.values():
            yield from _walk(value)


def _is_recipe(node: dict[str, Any]) -> bool:
    types = node.get("@type")
    types = types if isinstance(types, list) else [types]
    return any(str(t).lower() == "recipe" for t in types if t)


def _jsonld_recipe(html: str) -> dict[str, Any] | None:
    """First `Recipe` node in any JSON-LD block, however deeply nested.

    Sites bury it under `@graph`, inside arrays, and ship raw newlines inside
    strings — hence the control-character retry.
    """
    for block in _LD_RE.findall(html):
        raw = block.strip()
        for candidate in (raw, _CONTROL_RE.sub(" ", raw)):
            try:
                data = json.loads(candidate)
            except ValueError:
                continue
            for node in _walk(data):
                if _is_recipe(node):
                    return node
            break
    return None


# ---------------------------------------------------------------------------
# Tier 2 — microdata
# ---------------------------------------------------------------------------

# Void elements never get an end tag, so they must not go on the open-element
# stack or every later `</div>` unwinds one frame too far.
_VOID_TAGS = frozenset(
    {
        "area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr",
    }
)
_VALUE_ATTRS = ("content", "datetime", "href", "src", "value")

# Sites hang `itemprop="recipeInstructions"` on a wrapper holding the whole
# method as paragraphs. Text capture has to mark those boundaries, or the steps
# fuse into one blob and the only way back out is guessing at sentences.
_BLOCK_TAGS = frozenset(
    {
        "p", "div", "li", "br", "tr", "section", "article",
        "h1", "h2", "h3", "h4", "h5", "h6",
    }
)


def _tidy_lines(text: str) -> str:
    """Collapse runs of spaces per line, drop empty lines, keep the breaks."""
    lines = (" ".join(line.split()) for line in text.split("\n"))
    return "\n".join(line for line in lines if line)


class _MicrodataParser(HTMLParser):
    """Collect microdata items, keeping each `itemprop` with its owning scope.

    Scope ownership is the whole point. A naive "grab every itemprop" reads the
    author's `name` off the nested `Person` and calls the recipe "Ania Gotuje".
    An `itemprop` belongs to the innermost open `itemscope`, so both are tracked
    as stacks and props land in `self._scopes[-1]`.
    """

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.items: list[dict[str, Any]] = []
        self._open: list[dict[str, Any]] = []  # open elements
        self._scopes: list[dict[str, Any]] = []  # open itemscopes

    def _add(self, prop: str, value: Any) -> None:
        if self._scopes:
            self._scopes[-1]["props"].setdefault(prop, []).append(value)

    def _break(self) -> None:
        """Mark a block boundary in every buffer still capturing text."""
        for frame in self._open:
            if frame["buf"] is not None:
                frame["buf"].append("\n")

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        prop = attributes.get("itemprop")
        frame: dict[str, Any] = {"tag": tag, "scope": False, "prop": None, "buf": None}

        if tag in _BLOCK_TAGS:
            self._break()

        if "itemscope" in attributes:
            item: dict[str, Any] = {
                "type": attributes.get("itemtype") or "",
                "props": {},
            }
            if prop:
                self._add(prop, item)  # nested item, e.g. `nutrition`
            self._scopes.append(item)
            self.items.append(item)
            frame["scope"] = True
        elif prop and self._scopes:
            literal = next(
                (attributes[a] for a in _VALUE_ATTRS if attributes.get(a)), None
            )
            if literal:
                self._add(prop, literal.strip())
            else:
                # No value attribute: the text content is the value.
                frame["prop"] = prop
                frame["buf"] = []

        if tag in _VOID_TAGS:
            if frame["scope"]:
                self._scopes.pop()
            return
        self._open.append(frame)

    def handle_endtag(self, tag: str) -> None:
        if tag in _BLOCK_TAGS:
            self._break()
        # Tolerate unclosed tags: unwind to the nearest frame that matches.
        for index in range(len(self._open) - 1, -1, -1):
            if self._open[index]["tag"] != tag:
                continue
            for frame in reversed(self._open[index:]):
                if frame["prop"] and frame["buf"] is not None:
                    text = _tidy_lines("".join(frame["buf"]))
                    if text:
                        self._add(frame["prop"], text)
                if frame["scope"] and self._scopes:
                    self._scopes.pop()
            del self._open[index:]
            return

    def handle_data(self, data: str) -> None:
        # An itemprop's value is its whole subtree's text, so feed every open
        # frame that is still capturing.
        for frame in self._open:
            if frame["buf"] is not None:
                frame["buf"].append(data)


def _flatten(value: Any) -> Any:
    """A nested microdata item collapses to a plain dict of its props."""
    if isinstance(value, dict) and "props" in value:
        return {k: (v[0] if len(v) == 1 else v) for k, v in value["props"].items()}
    return value


def _microdata_recipe(html: str) -> dict[str, Any] | None:
    """The page's `schema.org/Recipe` item, shaped like the JSON-LD node."""
    if "schema.org/Recipe" not in html:
        return None

    parser = _MicrodataParser()
    try:
        parser.feed(html)
    except (AssertionError, ValueError):  # malformed markup; take what we got
        _LOGGER.debug("microdata parse ended early", exc_info=True)

    item = next(
        (i for i in parser.items if i["type"].rstrip("/").lower().endswith("/recipe")),
        None,
    )
    if item is None or not item["props"].get("recipeIngredient"):
        # A Recipe scope with no ingredients is a stub (a card in a listing).
        return None

    # Single-valued props collapse; list-valued ones stay lists.
    multi = {"recipeIngredient", "recipeInstructions", "image", "keywords"}
    node: dict[str, Any] = {}
    for key, values in item["props"].items():
        flat = [_flatten(v) for v in values]
        node[key] = flat if key in multi else (flat[0] if len(flat) == 1 else flat)
    return node


# ---------------------------------------------------------------------------
# schema.org -> our Recipe shape
# ---------------------------------------------------------------------------

_TAG_RE = re.compile(r"<[^>]+>")
_BLOCK_END_RE = re.compile(r"</(p|div|li|h[1-6]|tr|section)>|<br\s*/?>", re.I)
_DROP_RE = re.compile(
    r"<(script|style|noscript|template)\b[^>]*>.*?</\1>", re.DOTALL | re.IGNORECASE
)
_WS_RE = re.compile(r"[ \t ]+")
_BLANKS_RE = re.compile(r"\n{3,}")


def _text(value: Any) -> str:
    """A schema.org value as clean text: unwrap, strip tags, collapse space."""
    if isinstance(value, dict):
        value = value.get("@value") or value.get("text") or value.get("name") or ""
    if isinstance(value, list):
        value = next((v for v in value if v), "")
        if isinstance(value, (dict, list)):
            return _text(value)
    text = unescape(_TAG_RE.sub(" ", str(value or "")))
    return _WS_RE.sub(" ", text).strip()


def _as_list(value: Any) -> list[Any]:
    if value is None or value == "":
        return []
    return value if isinstance(value, list) else [value]


_ISO_DURATION_RE = re.compile(
    r"^P(?:(?P<days>\d+)D)?"
    r"(?:T(?:(?P<hours>\d+)H)?(?:(?P<minutes>\d+)M)?(?:\d+(?:\.\d+)?S)?)?$",
    re.I,
)


def _minutes(value: Any) -> int:
    """`PT1H30M` -> 90. Anything unparseable -> 0."""
    raw = _text(value)
    if not raw:
        return 0
    match = _ISO_DURATION_RE.match(raw)
    if not match:
        # A bare number of minutes shows up on hand-rolled microdata.
        digits = re.match(r"^\s*(\d+)\s*$", raw)
        return int(digits.group(1)) if digits else 0
    parts = match.groupdict()
    return (
        int(parts["days"] or 0) * 1440
        + int(parts["hours"] or 0) * 60
        + int(parts["minutes"] or 0)
    )


def _servings(value: Any) -> int:
    """`"4 servings"`, `["4", "4 portions"]`, `"4-6"` -> 4. Default 2."""
    for candidate in _as_list(value):
        match = re.search(r"\d+", _text(candidate))
        if match:
            return max(1, min(99, int(match.group())))
    return 2


_MAX_STEPS = 60


def _steps(value: Any) -> list[str]:
    """Flatten `recipeInstructions` out of its many shapes into ordered text."""
    steps: list[str] = []
    for entry in _as_list(value):
        if isinstance(entry, dict):
            # HowToSection nests the real steps under itemListElement.
            if entry.get("itemListElement"):
                steps.extend(_steps(entry["itemListElement"]))
                continue
            entry = entry.get("text") or entry.get("name") or ""
        if text := _text(entry):
            steps.extend(_split_steps(text))
    return [step for step in steps if len(step) > 2][:_MAX_STEPS]


def _split_steps(text: str) -> list[str]:
    """One instruction value -> the steps inside it.

    Sites that mark up the whole method as a single `recipeInstructions` wrapper
    still separate steps with paragraphs, and the parsers keep those newlines —
    so prefer them. Sentence-splitting is the last resort, and a poor one: it
    turns a chatty intro into forty one-line "steps".
    """
    if "\n" in text:
        return [line.strip() for line in text.split("\n")]
    if len(text) <= 400:
        return [text.strip()]

    numbered = [p.strip() for p in re.split(r"(?:(?<=\.)|^)\s*\d{1,2}[.)]\s+", text)]
    if len(numbered) > 1:
        return numbered
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+(?=[A-ZŁŚŻŹĆĄĘÓŃ])", text)]


# A blob short enough to be a real method is left alone; only a whole-article
# wrapper is long enough to be worth cutting.
_MIN_BLOB_STEPS = 8
_MIN_BLOB_STEP_CHARS = 12


def _key(text: str) -> str:
    return " ".join(str(text).split()).casefold().rstrip(":.")


def _trim_method(
    steps: list[str], ingredient_lines: list[str], title: str, description: str
) -> tuple[list[str], bool]:
    """Cut the preamble when `recipeInstructions` wraps the whole article.

    Some sites hang the property on the article body, so the "method" opens with
    the intro, the nutrition table and the ingredient list before reaching step
    one. The tell is the ingredient lines showing up among the steps — and since
    every recipe ever written puts the method *after* the ingredients, dropping
    everything through the last of them is a safe generic cut.

    Returns the steps and whether it had to do this, so the caller can warn.
    """
    if len(steps) < _MIN_BLOB_STEPS:
        return steps, False

    ingredients = {_key(line) for line in ingredient_lines if line}
    matches = [i for i, step in enumerate(steps) if _key(step) in ingredients]
    if len(matches) < 3:
        return steps, False

    boilerplate = ingredients | {_key(title), _key(description)}
    kept = [
        step
        for step in steps[matches[-1] + 1 :]
        if len(step) >= _MIN_BLOB_STEP_CHARS and _key(step) not in boilerplate
    ]
    return (kept, True) if kept else (steps, False)


def _images(value: Any, base_url: str) -> list[str]:
    urls: list[str] = []
    for entry in _as_list(value):
        if isinstance(entry, dict):
            entry = entry.get("url") or entry.get("contentUrl") or ""
        url = str(entry or "").strip()
        if url and not url.startswith("data:"):
            urls.append(urljoin(base_url, url))
    return urls


_NUTRITION_KEYS = {
    "calories": "calories",
    "proteinContent": "protein",
    "carbohydrateContent": "carbs",
    "fatContent": "fat",
}


def _nutrition(value: Any) -> dict[str, float]:
    """`NutritionInformation` -> our per-serving dict, numbers only.

    schema.org states these per `servingSize`, which in practice is one serving.
    A unit suffix (`"301 kcal"`, `"5 g"`) is dropped — our model stores bare
    numbers and the UI supplies the units.
    """
    if not isinstance(value, dict):
        return {}
    source = _flatten(value) if "props" in value else value
    out: dict[str, float] = {}
    for schema_key, our_key in _NUTRITION_KEYS.items():
        match = re.search(r"\d+(?:[.,]\d+)?", _text(source.get(schema_key)))
        if match:
            out[our_key] = float(match.group().replace(",", "."))
    return out


def _author_names(node: dict[str, Any]) -> set[str]:
    """Every name under `author`, folded. Handles Person, list, and bare string."""
    names: set[str] = set()
    for entry in _as_list(node.get("author")):
        if isinstance(entry, dict):
            entry = entry.get("name") or ""
        if name := _text(entry):
            names.add(name.casefold())
    return names


def _tags(node: dict[str, Any], known: list[str], title: str = "") -> list[str]:
    """Keywords + category + cuisine, deduped, preferring the user's own casing.

    Sites stuff both the dish name and the author's byline into `keywords` —
    BBC Good Food tags its lasagne "Angela Boggiano". A tag that repeats the
    title says nothing, and a person's name is not a tag, so drop both.
    """
    raw: list[str] = []
    for key in ("recipeCategory", "recipeCuisine", "keywords"):
        for entry in _as_list(node.get(key)):
            raw.extend(p.strip() for p in _text(entry).split(",") if p.strip())

    by_fold = {t.casefold(): t for t in known}
    seen = _author_names(node)
    if title:
        seen.add(title.casefold())

    out: list[str] = []
    for tag in raw:
        fold = tag.casefold()
        if fold in seen or len(tag) > 32:
            continue
        seen.add(fold)
        out.append(by_fold.get(fold, tag))
    return out[:8]


# ---------------------------------------------------------------------------
# Ingredient lines
# ---------------------------------------------------------------------------

_UNICODE_FRACTIONS = {
    "¼": 0.25, "½": 0.5, "¾": 0.75, "⅐": 1 / 7, "⅑": 1 / 9, "⅒": 0.1,
    "⅓": 1 / 3, "⅔": 2 / 3, "⅕": 0.2, "⅖": 0.4, "⅗": 0.6, "⅘": 0.8,
    "⅙": 1 / 6, "⅚": 5 / 6, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875,
}
_FRACTION_CHARS = "".join(_UNICODE_FRACTIONS)

# Canonical unit -> the spellings seen in the wild. Polish names fold onto the
# same canonical unit so `aggregate`'s "name|unit" key merges across languages.
_UNIT_ALIASES: dict[str, tuple[str, ...]] = {
    "g": ("g", "gr", "gram", "grams", "gramme", "grammes", "gramy", "gramów", "grama"),
    "kg": ("kg", "kilo", "kilos", "kilogram", "kilograms", "kilogramy"),
    "dag": ("dag", "dkg", "deka"),
    "mg": ("mg",),
    "ml": ("ml", "milliliter", "millilitre", "mililitr", "mililitry"),
    "l": ("l", "liter", "litre", "liters", "litres", "litr", "litry"),
    "tsp": ("tsp", "tsps", "teaspoon", "teaspoons", "łyżeczka", "łyżeczki", "łyżeczek"),
    "tbsp": (
        "tbsp", "tbsps", "tbs", "tablespoon", "tablespoons",
        "łyżka", "łyżki", "łyżek",
    ),
    "cup": ("cup", "cups", "szklanka", "szklanki", "szklanek"),
    "oz": ("oz", "ounce", "ounces"),
    "lb": ("lb", "lbs", "pound", "pounds"),
    "pinch": ("pinch", "pinches", "szczypta", "szczypty"),
    "clove": ("clove", "cloves", "ząbek", "ząbki", "ząbków"),
    "can": ("can", "cans", "tin", "tins", "puszka", "puszki", "puszek"),
    "jar": ("jar", "jars", "słoik", "słoika"),
    "pack": (
        "pack", "packs", "package", "packages", "packet", "packets",
        "opakowanie", "opakowania",
    ),
    "slice": ("slice", "slices", "plaster", "plastry", "plasterek", "plasterki"),
    "piece": ("piece", "pieces", "sztuka", "sztuki", "sztuk", "szt"),
    "sprig": ("sprig", "sprigs", "gałązka", "gałązki"),
    "stalk": ("stalk", "stalks", "łodyga", "łodygi"),
    "bunch": ("bunch", "bunches", "pęczek", "pęczki"),
    "handful": ("handful", "handfuls", "garść", "garści"),
    "stick": ("stick", "sticks", "kostka", "kostki"),
}
_UNIT_LOOKUP = {
    alias: canonical
    for canonical, aliases in _UNIT_ALIASES.items()
    for alias in aliases
}

_OPTIONAL_MARKERS = (
    "optional", "to taste", "if desired", "opcjonalnie", "do smaku", "wedle uznania",
)

_NUMBER = rf"(?:\d+(?:[.,]\d+)?|[{_FRACTION_CHARS}])"
_QUANTITY_RE = re.compile(
    rf"""^\s*
    (?P<qty>
        {_NUMBER}(?:\s*/\s*\d+)?              # 2  |  1/2  |  1,5  |  ½
        (?:\s+\d+\s*/\s*\d+)?                 # mixed: 1 1/2
        (?:\s*[-–—]\s*{_NUMBER})?             # range: 2-3
    )
    \s*(?P<rest>.*)$""",
    re.VERBOSE | re.DOTALL,
)


def _quantity_value(raw: str) -> float | str:
    """A leading quantity as a number when it is one, else the text as written.

    A range ("2-3") stays text on purpose: `Recipe.ingredients` treats
    non-numeric quantities as unscalable and unsummable, which is the honest
    answer for a range. Same reason `"a pinch"` survives untouched.
    """
    text = raw.strip()
    if re.search(r"[-–—]", text):
        return _WS_RE.sub(" ", text)

    total = 0.0
    for token in text.split():
        if token in _UNICODE_FRACTIONS:
            total += _UNICODE_FRACTIONS[token]
        elif "/" in token:
            numerator, _, denominator = token.partition("/")
            try:
                total += float(numerator) / float(denominator)
            except (ValueError, ZeroDivisionError):
                return _WS_RE.sub(" ", text)
        else:
            try:
                total += float(token.replace(",", "."))
            except ValueError:
                return _WS_RE.sub(" ", text)

    return round(total, 3) if total % 1 else int(total)


def _parse_ingredient_line(line: str) -> dict[str, Any]:
    """`"1 tbsp olive oil"` -> `{name, quantity, unit, category, optional}`.

    Deterministic and language-agnostic as far as the unit table reaches.
    `category` is deliberately left empty: it's semantic, and the AI pass fills
    it. An empty category still exports fine, it just sorts under "other".
    """
    text = _WS_RE.sub(" ", unescape(str(line or ""))).strip()
    if not text:
        return {}

    optional = any(marker in text.casefold() for marker in _OPTIONAL_MARKERS)

    quantity: float | str = ""
    unit = ""
    rest = text

    if match := _QUANTITY_RE.match(text):
        quantity = _quantity_value(match.group("qty"))
        rest = match.group("rest").strip()

        # The unit, if any, is the token right after the number.
        head, _, tail = rest.partition(" ")
        canonical = _UNIT_LOOKUP.get(head.rstrip(".").casefold())
        if canonical:
            unit = canonical
            rest = tail.strip()

    name = rest.lstrip("-–—•, ").strip() or text
    return {
        "name": name,
        "quantity": quantity,
        "unit": unit,
        "category": "",
        "optional": optional,
    }


def _country(node: dict[str, Any]) -> str:
    """`recipeCuisine` -> ISO alpha-2 ("Kuchnia włoska" -> "IT"), "" if unknown.

    Sites write it every which way — "Polish", "kuchnia polska", "Polska,
    Śląska" — and some put "Mediterranean" or "Asian", which is no country.
    """
    for entry in _as_list(node.get("recipeCuisine")):
        for part in _text(entry).split(","):
            if code := cuisine_country(part):
                return code
    return ""


def _ingredients(value: Any) -> list[dict[str, Any]]:
    lines = (_parse_ingredient_line(_text(entry)) for entry in _as_list(value))
    return [line for line in lines if line.get("name")]


# ---------------------------------------------------------------------------
# Draft assembly
# ---------------------------------------------------------------------------

_TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.DOTALL | re.IGNORECASE)
_OG_TITLE_RE = re.compile(
    r'<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)', re.I
)


def _page_title(html: str) -> str:
    for pattern in (_OG_TITLE_RE, _TITLE_RE):
        if match := pattern.search(html):
            title = _text(match.group(1))
            if title:
                return title.split(" | ")[0].split(" - ")[0].strip()
    return "Zaimportowany przepis"


def _draft_from_node(
    node: dict[str, Any], url: str, html: str, known_tags: list[str]
) -> dict[str, Any]:
    """Map a schema.org Recipe node onto the fields `add_recipe` accepts."""
    prep = _minutes(node.get("prepTime"))
    cook = _minutes(node.get("cookTime"))
    if not prep and not cook:
        # Only a total: call it cook time rather than inventing a split.
        cook = _minutes(node.get("totalTime"))

    title = _text(node.get("name")) or _page_title(html)
    description = _text(node.get("description"))[:500]
    # Microdata rarely marks up the hero image; og:image is the same picture.
    images = _images(node.get("image"), url) or _images(_og_image(html), url)

    raw_lines = raw_ingredient_lines(node)
    steps, trimmed = _trim_method(
        _steps(node.get("recipeInstructions")), raw_lines, title, description
    )

    return {
        "title": title,
        "description": description,
        "tags": _tags(node, known_tags, title),
        "servings": _servings(node.get("recipeYield")),
        "prep_minutes": prep,
        "cook_minutes": cook,
        "ingredients": _ingredients(node.get("recipeIngredient")),
        "steps": steps,
        "nutrition": _nutrition(node.get("nutrition")),
        "photos": [],
        "source_url": url,
        "country": _country(node),
        # Stripped by the importer before the draft goes out.
        "_image_urls": images,
        "_trimmed": trimmed,
    }


def raw_ingredient_lines(node: dict[str, Any]) -> list[str]:
    """The ingredient strings exactly as the site wrote them."""
    lines = (_text(entry) for entry in _as_list(node.get("recipeIngredient")))
    return [line for line in lines if line]


def _page_text(html: str) -> str:
    """Strip a page down to the text an LLM should read."""
    stripped = _DROP_RE.sub(" ", html)
    stripped = _BLOCK_END_RE.sub("\n", stripped)
    text = unescape(_TAG_RE.sub(" ", stripped))
    text = _WS_RE.sub(" ", text)
    text = "\n".join(line.strip() for line in text.split("\n"))
    return _BLANKS_RE.sub("\n\n", text).strip()[:AI_TEXT_MAX_CHARS]


# ---------------------------------------------------------------------------
# AI (optional, via whatever provider the user configured)
# ---------------------------------------------------------------------------

# HA 2026.10 swapped voluptuous for probatio, and ai_task providers now render
# `structure` with probatio.to_openapi, which rejects a voluptuous schema.
try:
    import probatio as _s
except ImportError:
    _s = vol

_TEXT = selector.selector({"text": None})
_BOOL = selector.selector({"boolean": None})


def _number(minimum: int, maximum: int) -> Any:
    return selector.selector({"number": {"min": minimum, "max": maximum}})


_INGREDIENT_SCHEMA = _s.Schema(
    {
        _s.Required("name", description="Ingredient name only, no quantity or unit"): _TEXT,
        _s.Required(
            "quantity",
            description=(
                "The amount as a number, e.g. '250'. Use free text like 'a pinch' "
                "or '2-3' only when it genuinely is not one number. Empty if none."
            ),
        ): _TEXT,
        _s.Required(
            "unit",
            description="Unit, e.g. g, kg, ml, l, tsp, tbsp, cup, clove, can. Empty if none.",
        ): _TEXT,
        _s.Required(
            "category",
            description=f"Exactly one of: {', '.join(INGREDIENT_CATEGORIES)}",
        ): selector.selector({"select": {"options": list(INGREDIENT_CATEGORIES)}}),
        _s.Required(
            "optional", description="True if garnish, to taste, or marked optional"
        ): _BOOL,
    }
)

_NORMALIZE_SCHEMA = _s.Schema(
    {
        _s.Required(
            "ingredients",
            description="One entry per input line, same order, same count",
        ): _s.All([_INGREDIENT_SCHEMA]),
        _s.Optional(
            "tags", description="2-5 short lowercase recipe tags"
        ): _s.All([_TEXT]),
    }
)

_EXTRACT_SCHEMA = _s.Schema(
    {
        _s.Required("title", description="The dish name"): _TEXT,
        _s.Optional("description", description="One or two sentences"): _TEXT,
        _s.Required("servings", description="How many people it serves"): _number(1, 99),
        _s.Optional("prep_minutes", description="Prep time in minutes"): _number(0, 1440),
        _s.Optional("cook_minutes", description="Cook time in minutes"): _number(0, 1440),
        _s.Required("ingredients", description="Every ingredient"): _s.All(
            [_INGREDIENT_SCHEMA]
        ),
        _s.Required("steps", description="The method, one entry per step"): _s.All([_TEXT]),
        _s.Optional("tags", description="2-5 short lowercase tags"): _s.All([_TEXT]),
    }
)


def _ai_entities(hass: HomeAssistant) -> list[str]:
    """Every configured `ai_task` entity.

    `default_config` pulls the `ai_task` integration in whether or not a provider
    (Ollama, Gemini, OpenAI…) is set up, so its presence in `components` proves
    nothing — only an entity does.
    """
    if "ai_task" not in hass.config.components:
        return []
    return hass.states.async_entity_ids("ai_task")


def _preferred_ai_entity(hass: HomeAssistant) -> str | None:
    """The entity the user set as the default AI task, if any."""
    try:
        from homeassistant.components.ai_task.const import (  # noqa: PLC0415
            DATA_PREFERENCES,
        )
    except ImportError:
        return None
    prefs = hass.data.get(DATA_PREFERENCES)
    return getattr(prefs, "gen_data_entity_id", None) if prefs else None


def _resolve_ai_entity(hass: HomeAssistant, entity_id: str | None) -> str | None:
    """Which `ai_task` entity to use for this import, or None to skip AI.

    Order: an explicitly requested entity, then the user's preferred one, then —
    if there's exactly one — that. Auto-picking the sole entity is what lets an
    import use AI the moment a provider is added, without also making the user
    set a "preferred" entity. With several entities and no preference we don't
    guess; the caller warns and falls back to the deterministic parse.
    """
    if entity_id:
        return entity_id
    entities = _ai_entities(hass)
    preferred = _preferred_ai_entity(hass)
    if preferred and preferred in entities:
        return preferred
    return entities[0] if len(entities) == 1 else None


async def _ai_generate(
    hass: HomeAssistant,
    *,
    entity_id: str | None,
    task_name: str,
    instructions: str,
    structure: Any,
) -> dict[str, Any]:
    """Run one `ai_task` data generation and return its object."""
    from homeassistant.components import ai_task  # noqa: PLC0415 - optional dependency

    result = await ai_task.async_generate_data(
        hass,
        task_name=task_name,
        entity_id=entity_id,
        instructions=instructions,
        structure=structure,
    )
    data = result.data
    if isinstance(data, str):  # some providers hand back the raw JSON text
        data = json.loads(data)
    if not isinstance(data, dict):
        raise HomeAssistantError("zadanie AI nie zwróciło obiektu")
    return data


def _clean_ai_ingredients(raw: Any) -> list[dict[str, Any]]:
    """Trust the AI's split, not its types."""
    lines: list[dict[str, Any]] = []
    for entry in raw if isinstance(raw, list) else []:
        if not isinstance(entry, dict):
            continue
        name = str(entry.get("name") or "").strip()
        if not name:
            continue
        quantity = str(entry.get("quantity") or "").strip()
        if quantity:
            numeric = _quantity_value(quantity)
            quantity = numeric if not isinstance(numeric, str) else quantity
        category = str(entry.get("category") or "").strip().lower()
        lines.append(
            {
                "name": name,
                "quantity": quantity,
                "unit": str(entry.get("unit") or "").strip(),
                "category": category if category in INGREDIENT_CATEGORIES else "",
                "optional": bool(entry.get("optional")),
            }
        )
    return lines


async def _ai_normalize(
    hass: HomeAssistant,
    entity_id: str | None,
    raw_lines: list[str],
    draft: dict[str, Any],
    known_tags: list[str],
) -> None:
    """Refine a structured-data draft in place: split lines, assign categories.

    Only the ingredient strings go over the wire — a few hundred tokens, not the
    page. The AI must return one entry per input line so we can tell a refusal
    from a silent drop; on any mismatch we keep the deterministic parse.
    """
    numbered = "\n".join(f"{i + 1}. {line}" for i, line in enumerate(raw_lines))
    tag_hint = (
        f"Prefer these existing tags where they fit: {', '.join(known_tags)}."
        if known_tags
        else ""
    )
    instructions = (
        f"These are the {len(raw_lines)} ingredient lines of the recipe "
        f'"{draft["title"]}", exactly as the website wrote them.\n\n'
        f"{numbered}\n\n"
        f"For each line, in the same order, return name, quantity, unit, "
        f"category and optional. Return exactly {len(raw_lines)} entries.\n"
        "Keep the original language of the ingredient names. Do not translate, "
        "invent, merge, or drop anything. Put descriptors that belong to the "
        "ingredient in the name (e.g. 'plain flour', 'ripe bananas').\n"
        f"Also suggest 2-5 tags for the recipe. {tag_hint}"
    )

    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="normalize recipe ingredients",
        instructions=instructions,
        structure=_NORMALIZE_SCHEMA,
    )

    ingredients = _clean_ai_ingredients(data.get("ingredients"))
    if len(ingredients) != len(raw_lines):
        raise HomeAssistantError(
            f"AI zwróciło {len(ingredients)} składników dla "
            f"{len(raw_lines)} linii"
        )
    draft["ingredients"] = ingredients

    if not draft["tags"]:
        node = {"keywords": [t for t in data.get("tags") or [] if isinstance(t, str)]}
        draft["tags"] = _tags(node, known_tags, draft["title"])


async def _ai_extract(
    hass: HomeAssistant,
    entity_id: str | None,
    html: str,
    url: str,
    known_tags: list[str],
) -> dict[str, Any]:
    """Last resort: read the recipe out of the page's text."""
    instructions = (
        "The text below is a recipe web page, stripped of its markup. Extract "
        "the recipe. Keep the original language. Ignore navigation, comments, "
        "adverts and other recipes that are merely linked.\n\n"
        f"--- page: {url}\n{_page_text(html)}"
    )
    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="extract recipe from page",
        instructions=instructions,
        structure=_EXTRACT_SCHEMA,
    )

    ingredients = _clean_ai_ingredients(data.get("ingredients"))
    if not ingredients:
        raise HomeAssistantError("AI nie znalazło składników na tej stronie")

    steps = [str(s).strip() for s in data.get("steps") or [] if str(s).strip()]
    node = {"keywords": [t for t in data.get("tags") or [] if isinstance(t, str)]}
    title = str(data.get("title") or "").strip() or _page_title(html)

    return {
        "title": title,
        "description": str(data.get("description") or "").strip()[:500],
        "tags": _tags(node, known_tags, title),
        "servings": _servings(data.get("servings")),
        "prep_minutes": int(data.get("prep_minutes") or 0),
        "cook_minutes": int(data.get("cook_minutes") or 0),
        "ingredients": ingredients,
        "steps": steps,
        "nutrition": {},
        "photos": [],
        "source_url": url,
        "country": "",
        "_image_urls": _images(_og_image(html), url),
    }


_OG_IMAGE_RE = re.compile(
    r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', re.I
)


def _og_image(html: str) -> str:
    match = _OG_IMAGE_RE.search(html)
    return match.group(1) if match else ""


# ---------------------------------------------------------------------------
# Photo
# ---------------------------------------------------------------------------


async def _download_photo(hass: HomeAssistant, urls: list[str]) -> str | None:
    """Store the first image that downloads and decodes. Never raises."""
    for url in urls[:3]:
        try:
            raw, _, _ = await _fetch(
                hass,
                url,
                accept="image/*",
                allowed_types=("image/",),
                max_bytes=MAX_UPLOAD_BYTES,
            )
            return await async_store_image(hass, raw)
        except (HomeAssistantError, ValueError, OSError) as err:
            _LOGGER.debug("Could not import recipe photo %s: %s", url, err)
    return None


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------


async def async_import_recipe(
    hass: HomeAssistant,
    url: str,
    *,
    use_ai: bool = True,
    ai_entity_id: str | None = None,
    download_photo: bool = True,
    known_tags: list[str] | None = None,
) -> dict[str, Any]:
    """Turn a recipe URL into a draft recipe. Never touches the store.

    Returns `{"draft": {...}, "source": ..., "used_ai": bool, "warnings": [...]}`.
    The draft is exactly the field set `add_recipe` takes, so the panel can
    prefill its editor and let the user check it before saving — a scrape should
    never save itself. `used_ai` says whether an AI task refined/extracted it.
    """
    known_tags = known_tags or []
    warnings: list[str] = []

    body, final_url, charset = await _fetch(
        hass,
        url.strip(),
        accept="text/html,application/xhtml+xml",
        allowed_types=_HTML_TYPES,
        max_bytes=IMPORT_MAX_BYTES,
    )
    html = _decode(body, charset)

    ai_entity = _resolve_ai_entity(hass, ai_entity_id) if use_ai else None
    if use_ai and ai_entity is None:
        if len(_ai_entities(hass)) > 1:
            warnings.append(
                "Jest kilka encji zadań AI i żadna nie jest domyślna, "
                "więc kategorie składników zostały puste. Ustaw preferowaną "
                "encję zadań AI, aby była używana automatycznie."
            )
        else:
            warnings.append(
                "Nie skonfigurowano encji zadań AI, więc kategorie składników "
                "zostały puste. Dodaj ją (Ollama działa lokalnie i za darmo), aby import był dokładniejszy."
            )

    used_ai = False
    node = _jsonld_recipe(html)
    source = SOURCE_JSON_LD
    if node is None:
        node = _microdata_recipe(html)
        source = SOURCE_MICRODATA

    if node is not None:
        draft = _draft_from_node(node, final_url, html, known_tags)
        if draft.pop("_trimmed", False):
            warnings.append(
                "Ta strona oznacza cały artykuł jako sposób przygotowania, więc "
                "wstęp został obcięty. Sprawdź kroki."
            )
        raw_lines = raw_ingredient_lines(node)
        if ai_entity and raw_lines:
            try:
                await _ai_normalize(hass, ai_entity, raw_lines, draft, known_tags)
                used_ai = True
            except (HomeAssistantError, ValueError, KeyError) as err:
                # The deterministic parse is already in the draft; keep it.
                _LOGGER.debug("AI normalization failed: %s", err)
                warnings.append(f"Porządkowanie przez AI nie powiodło się ({err}); użyto zwykłego odczytu.")
    elif ai_entity:
        source = SOURCE_AI
        draft = await _ai_extract(hass, ai_entity, html, final_url, known_tags)
        used_ai = True
        warnings.append(
            "Ta strona nie ma znaczników przepisu, więc AI odczytało go z treści. "
            "Sprawdź ilości."
        )
    else:
        raise HomeAssistantError(
            f"{urlparse(final_url).netloc} nie publikuje znaczników przepisu, a nie "
            "skonfigurowano encji zadań AI, która odczytałaby stronę"
        )

    if not draft["ingredients"]:
        raise HomeAssistantError(f"nie znaleziono składników pod {final_url}")

    if not draft["steps"]:
        warnings.append("Nie znaleziono sposobu przygotowania; dodaj kroki samodzielnie.")

    image_urls = draft.pop("_image_urls", [])
    if download_photo and image_urls:
        if path := await _download_photo(hass, image_urls):
            draft["photos"] = [path]
        else:
            warnings.append("Nie udało się pobrać zdjęcia przepisu.")

    return {
        "draft": draft,
        "source": source,
        "used_ai": used_ai,
        "warnings": warnings,
    }

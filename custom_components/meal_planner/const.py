from datetime import timedelta

DOMAIN = "meal_planner"

# Frontend wiring. Keep these in sync with frontend/src/const.ts and build.mjs.
PANEL_URL_PATH = "meal-planner"  # sidebar route -> /meal-planner
PANEL_TITLE = "Posiłki"
PANEL_ICON = "mdi:silverware-fork-knife"
PANEL_ELEMENT = "meal-planner-panel"  # matches the custom element name

FRONTEND_URL_BASE = "/meal_planner_frontend"  # served static path prefix
FRONTEND_SCRIPT = "meal_planner.js"  # built bundle in frontend/

# Recipe photos. Files live under config/<domain>/media (conventions §4); the
# store only ever holds the served path. Both views require auth — the frontend
# loads the media view through a signed URL so a plain <img src> works.
MEDIA_SUBDIR = "media"
MEDIA_URL_BASE = f"/api/{DOMAIN}/media"
UPLOAD_URL = f"/api/{DOMAIN}/upload"
MAX_UPLOAD_BYTES = 8 * 1024 * 1024
# Longest edge kept when re-encoding an upload. Keeps galleries fast on mobile.
IMAGE_MAX_EDGE = 1600
SIGNED_URL_TTL = timedelta(hours=12)

# Persistence
STORAGE_KEY = f"{DOMAIN}.data"
STORAGE_VERSION = 1
SAVE_DELAY = 1.0  # seconds; coalesces rapid edits into one write

# Runtime data keys
DATA_MANAGER = "manager"

# Dispatcher signal fired when the store changes (drives WS push + entities).
SIGNAL_UPDATE = f"{DOMAIN}_update"

# Bus events (public contract for automations / other integrations).
EVENT_UPDATED = f"{DOMAIN}_updated"

# Meal plan slots, in day order (also the calendar/planner sort order).
SLOTS: tuple[str, ...] = ("breakfast", "lunch", "dinner", "snack")
SLOT_LABELS: dict[str, str] = {
    "breakfast": "Śniadanie",
    "lunch": "Obiad",
    "dinner": "Kolacja",
    "snack": "Przekąska",
}

# Seeded into the managed tag vocabulary the first time the store loads. After
# that the vocabulary is the user's — this list is never re-applied.
DEFAULT_TAGS: tuple[str, ...] = (
    "śniadanie",
    "obiad",
    "kolacja",
    "lekkie",
    "słodkie",
    "mięsne",
    "owocowe",
    "wegańskie",
    "szybkie",
)
# Older versions seeded the vocabulary in English. The first start after the
# switch to Polish renames those untouched presets once (see MealManager).
LEGACY_TAGS_PL: dict[str, str] = {
    "breakfast": "śniadanie",
    "lunch": "obiad",
    "dinner": "kolacja",
    "light": "lekkie",
    "sweet": "słodkie",
    "meat": "mięsne",
    "fruit": "owocowe",
    "vegan": "wegańskie",
    "quick": "szybkie",
}

# The shopping-list integration we export to (services contract, no imports).
SHOPPING_DOMAIN = "family_shopping"
SHOPPING_SERVICE_ADD_ITEMS = "add_items"

# Recipe import (URL -> draft recipe). See recipe_import.py.
#
# An honest User-Agent is enough: every site that publishes recipe markup at all
# serves it to this string. The ones that block (Cloudflare pay-per-crawl, hard
# paywalls) answer 402/403 to a spoofed Chrome too, so there's nothing to gain
# by pretending to be a browser.
IMPORT_USER_AGENT = (
    "Mozilla/5.0 (compatible; HomeAssistant meal_planner recipe importer)"
)
IMPORT_TIMEOUT = 20  # seconds, total per request
IMPORT_MAX_BYTES = 4 * 1024 * 1024  # recipe pages are big; 4 MB is generous
IMPORT_MAX_REDIRECTS = 5
# Page text handed to the AI when a page carries no recipe markup at all.
AI_TEXT_MAX_CHARS = 12000

# Suggested ingredient categories. family_shopping stores categories as free
# text, so this is a vocabulary rather than a constraint — but pinning the
# importer to it keeps `export_to_shopping` merging tidily instead of scattering
# the same item across "veg", "produce" and "Vegetables".
INGREDIENT_CATEGORIES: tuple[str, ...] = (
    "warzywa i owoce",
    "mięso",
    "ryby",
    "nabiał",
    "pieczywo",
    "spiżarnia",
    "przyprawy",
    "mrożonki",
    "napoje",
    "inne",
)
LEGACY_CATEGORIES_PL: dict[str, str] = {
    "produce": "warzywa i owoce",
    "meat": "mięso",
    "seafood": "ryby",
    "dairy": "nabiał",
    "bakery": "pieczywo",
    "pantry": "spiżarnia",
    "spices": "przyprawy",
    "frozen": "mrożonki",
    "drinks": "napoje",
    "other": "inne",
}

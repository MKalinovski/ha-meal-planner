from datetime import timedelta

DOMAIN = "meal_planner"

# Frontend wiring. Keep these in sync with frontend/src/const.ts and build.mjs.
PANEL_URL_PATH = "meal-planner"  # sidebar route -> /meal-planner
PANEL_TITLE = "Posiłki"
PANEL_ICON = "mdi:silverware-fork-knife"
PANEL_ELEMENT = "meal-planner-panel"  # matches the custom element name

FRONTEND_URL_BASE = "/meal_planner_frontend"  # served static path prefix
FRONTEND_SCRIPT = "meal_planner.js"  # built bundle in frontend/
WORLD_MAP_FILE = "world.json"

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

# Recipe catalog (other people's recipes + dish ideas). See catalog.py.
#
# Lives in config/<domain>/catalog/*.json, never in the Store: it's megabytes,
# and the Store snapshot is pushed to every open panel on every change.
CATALOG_SUBDIR = "catalog"
CATALOG_FILE_SCHEMA = 1  # bump when the record shape changes; old files refetch
MEALDB_API = "https://www.themealdb.com/api/json/v1/1"
# TheMealDB has no "list everything" on the free key, but search-by-first-letter
# returns full records with no 100-item cap. 26 requests = the whole database.
MEALDB_LETTERS = "abcdefghijklmnopqrstuvwxyz"
MEALDB_REQUEST_GAP = 0.25  # seconds between letters; be a polite guest
WIKIDATA_SPARQL = "https://query.wikidata.org/sparql"
# Wikimedia asks for a descriptive User-Agent and blocks generic library ones.
CATALOG_USER_AGENT = "HomeAssistant-meal_planner/0.2 (recipe catalog; personal use)"
CATALOG_TIMEOUT = 30  # seconds per TheMealDB request
WIKIDATA_TIMEOUT = 90  # the dish query takes ~30 s; WDQS gives up at 60
CATALOG_MAX_BYTES = 16 * 1024 * 1024
# How old a source may get before the next check refetches it.
CATALOG_MAX_AGE: dict[str, timedelta] = {
    "mealdb": timedelta(days=7),
    "wikidata": timedelta(days=30),
}
# How often to look for stale sources. Also the retry delay after a failure.
CATALOG_CHECK_INTERVAL = timedelta(hours=6)
CATALOG_PAGE_DEFAULT = 48
CATALOG_PAGE_MAX = 200
# TheMealDB never states servings; its recipes (mostly from BBC Good Food and
# similar) are written for four. A copied recipe gets this as its base.
MEALDB_SERVINGS = 4
MEALDB_MEAL_URL = "https://www.themealdb.com/meal/{id}"
DATA_CATALOG = "catalog"

# AI over the catalog (catalog_ai.py). Every job is one ai_task call; free tiers
# allow a few dozen a day, so translation runs in batches with a gap and stops
# for a long while after hitting the limit.
CATALOG_I18N_FILE = "i18n"  # Polish titles + time estimates: catalog/i18n.json
TRANSLATE_GAP = 15  # seconds between translation batches
TRANSLATE_RETRY = timedelta(hours=6)  # after a failed batch
TRANSLATE_RETRY_LIMITED = timedelta(hours=24)  # after the provider's daily limit
SUGGEST_MAX_CANDIDATES = 1500  # dishes listed for one "Na co masz ochotę?" call
SUGGEST_TEXT_MAX = 300
SIGNAL_CATALOG_UPDATE = f"{DOMAIN}_catalog_update"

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

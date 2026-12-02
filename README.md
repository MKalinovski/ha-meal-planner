# Meal Assistant

Recipe box + weekly meal planner for Home Assistant that exports a week's
ingredients straight to the shopping list. 

## Installation (HACS)

1. HACS → ⋮ → **Custom repositories** → add `https://github.com/MKalinovski/ha-meal-planner`, type **Integration**.
2. Find it in HACS → **Download** → restart Home Assistant.
3. Settings → Devices & Services → **Add Integration** → search for it.

Updates show up in HACS automatically when a new GitHub release is published.

## Features (this version)

- Recipes with tags, servings, ingredient lines, steps, and nutrition fields.
- **7-day planner** — assign recipes to breakfast/lunch/dinner/snack slots.
- **Export to shopping** — aggregates the plan's ingredients (scaled by
  servings, merged by name+unit) and pushes them onto a `family_shopping`
  sub-list via that integration's service.
- `calendar.meal_plan` — the plan as native calendar events.
- `sensor.meal_planner_planned_this_week` — count of meals planned in the next
  7 days.
- Sidebar **Meals** panel + a **Meals this week** dashboard card.
- **Odkrywaj** (0.2.0): ~790 TheMealDB recipes and ~2500 Wikidata dish ideas
  beside your own, faceted filters, a world map of cuisines, "Losuj kraj",
  and — with an `ai_task` entity — "Na co masz ochotę?" suggestions, Polish
  titles, Polish copies and recipes written for ideas. Details below.
- Services for automations and Nestor: `suggest`, `random_country`,
  `search_catalog`, and `add_to_plan` by catalog `ref`.

## Architecture

Store-backed `MealManager` is the single
source of truth; the WebSocket `subscribe` command pushes recipes + plan on
every change.

| Piece | File |
|---|---|
| Data model (Recipe / PlanEntry) | `custom_components/meal_planner/models.py` |
| Store + mutations + ingredient aggregation | `manager.py` |
| WebSocket API (incl. `aggregate`) | `websocket.py` |
| Services (`export_to_shopping`, `add_to_plan`) | `services.py` / `services.yaml` |
| Calendar entity | `calendar.py` |
| Planned-this-week sensor | `sensor.py` |
| Frontend (Lit/TS) | `frontend/src/` → `.../frontend/meal_planner.js` |
| Recipe catalog: fetch, files, refresh schedule | `catalog.py` |
| Recipe catalog: record shapes + faceted search (no HA imports) | `catalog_index.py` |
| Country names / demonyms / ISO codes (generated) | `countries.py` ← `tools/gen_countries.py` |
| World map geometry (generated) | `frontend/world.json` ← `frontend/build-world.mjs` |
| World map element | `frontend/src/world-map.ts` |
| AI over the catalog: suggest, translate, idea recipes | `catalog_ai.py` |

### Recipe catalog and the "Odkrywaj" tab

Other people's recipes and dish ideas, searched together with your own:

- **TheMealDB** — ~790 full recipes (ingredients with measures, method, photo)
  from ~60 countries, via the free key `1`.
- **Wikidata** — ~2500 dishes with a country of origin from ~160 countries,
  CC0. Name, photo and a Wikipedia link only — "ideas", not recipes.

Nothing is downloaded until the catalog is first used (the first
`catalog_search`). After that a check every 6 h refetches TheMealDB weekly and
Wikidata monthly. A source is replaced only by a complete, non-empty fetch, so a
failed refresh keeps the previous data. Files live in
`config/meal_planner/catalog/` (~3 MB), never in the Store, and are not part of
this repo.

WebSocket commands:

| Command | Does |
|---|---|
| `meal_planner/catalog_search` | `query`, `countries[]` (ISO alpha-2, any of), `tags[]` (all of), `sources[]` (`mine`/`mealdb`/`wikidata`), `include[]`/`exclude[]` (ingredient terms), `max_minutes`, `sort` (`default`/`title`/`random`+`seed`), `offset`, `limit` (≤200) → `items`, `total`, `facets` (`country`, `tag`, `source`, each counted without its own filter), `status` |
| `meal_planner/catalog_get` | `ref` → the full record (ingredient lines, steps, links; own recipes include `recipe`) |
| `meal_planner/catalog_status` | counts, fetch dates, errors, refresh in progress |
| `meal_planner/catalog_refresh` | start a refresh now (`force`, `sources[]`); `started: false` if one is running |
| `meal_planner/catalog_subscribe` | pushes `status` on every change (download progress) |
| `meal_planner/catalog_adopt` | `ref` (+ `use_ai`) → copies a TheMealDB recipe into your recipes (photo, parsed ingredients, country, 4 servings; AI assigns shopping categories if an `ai_task` entity exists) and returns `{recipe_id, created, used_ai, warnings}`. A second adopt of the same dish reuses the copy (`Recipe.origin.ref`). Wikidata ideas are refused (`not_a_recipe`). |
| `meal_planner/catalog_suggest` | `text` (+ `include_ideas` and the search filters) → up to 5 dishes with a Polish `reason`, picked by one `ai_task` call from every dish the filters allow; without AI (or on failure / the provider's limit) the best word matches, and `notice` says why → `items`, `used_ai`, `notice`, `candidates` |
| `meal_planner/catalog_idea_recipe` | `ref` of a Wikidata idea → an AI-written recipe draft in the `import_url` shape (`source: "ai_idea"`, photo from Wikimedia, `origin` = the idea); nothing is saved. Errors: `not_found`, `not_an_idea`, `ai_failed` (also without an AI entity) |
| `meal_planner/catalog_translate` | translate the TheMealDB titles now, skipping the back-off; `reset: true` forgets every translation first → `started`, `status` |

Recipes carry `country` (ISO alpha-2; set in the editor or the recipe view, or
read from `recipeCuisine` on URL import — "Kuchnia włoska" → `IT`) and, for
copies, `origin` (`ref`, `url`). The planner's "+ Dodaj posiłek" sheet lists
catalog dishes under your own recipes; picking one copies it, then plans it.

The **Odkrywaj** tab browses everything at once: own recipes, TheMealDB recipes
and Wikidata ideas, 48 per page. Filters show facet counts and map one to one
onto `catalog_search` (source, countries, tags, ingredients you have / don't
want, time, order). The search text also matches country names in English and
Polish ("włoska", "włochy", "italian"). Without a query the listing is a daily
shuffle. A recipe card opens its ingredients and method with "Zapisz w moich"
and "Dodaj do planu" (the copy is made only once a slot is picked); an idea
opens its description, Wikipedia, a web search for a recipe, and "Dodaj
przepis" (the editor with its name and country filled in).

Above the filters sits a **world map**: each country is shaded by how many
dishes it has under the current filters (the country facet, log scale), a click
shows just that country, Shift/Ctrl-click adds one, and +/−, Ctrl+wheel, pinch
and drag zoom and pan. A chip strip of the busiest countries sits under it (the
keyboard and small-screen way in). **"Losuj kraj"** draws a country among those
with dishes under the current filters, skipping the last five draws; with
"tylko pełne przepisy" only countries with own or TheMealDB recipes count. The
map zooms to it, and a banner offers "Losuj danie" there.

The map ships no library: `npm run world` (`frontend/build-world.mjs`) projects
world-atlas `countries-50m` (Natural Earth, public domain) once with d3-geo,
simplifies it, and writes SVG path strings to
`custom_components/meal_planner/frontend/world.json` (~124 KB, committed). HA
serves it next to the bundle with long cache headers; the panel asks for it
with the bundle's `?v=` hash.

### AI over the catalog (`catalog_ai.py`)

Everything goes through the `ai_task` entity the URL importer already uses (no
API keys here; Gemini's free tier works — prefer Flash-Lite for its daily
limit). Each job is **one** call:

- **"Na co masz ochotę?"** — the Odkrywaj tab's top box; `catalog_suggest`.
  The AI chooses from up to 1500 candidate lines (~35–45k tokens: too much for
  small local models, narrow with filters there) and knows what was planned in
  the last 7 days. Invented refs are dropped.
- **Polish titles + time estimates** — in the background once an AI entity
  exists (after a TheMealDB download, and on the 6-hour check): 100 titles per
  call, 15 s apart, ~8 calls for the whole catalog, kept in
  `config/meal_planner/catalog/i18n.json` and laid over the records (the English
  title moves to `title_en` and stays searchable; estimated times carry
  `minutes_est` and show as "~45 min"). A failure pauses it for 6 h, the
  provider's limit for 24 h. `status.i18n` reports progress.
- **A copy in Polish** — `catalog_adopt` with AI translates the ingredients
  (with shopping categories, one line per line) and the method.
- **A recipe for an idea** — `catalog_idea_recipe`; the draft opens in the
  editor and starts with a "written by AI, check it" line.

Without an AI entity the catalog still works in English, and the suggestion
box falls back to word matching (any word of the sentence, Polish endings, a
~80-word Polish → English ingredient list).

Plan: `docs/meal-discover.md` in the suite repo.

### Ingredient aggregation

Quantities scale by `planned servings / recipe servings`. Lines with the same
normalized name **and** unit merge by summing numeric quantities; non-numeric
quantities and incompatible units stay as separate lines.

### Cross-integration contract (→ family_shopping)

`meal_planner.export_to_shopping { start_date?, end_date?, list? }` (defaults:
today..today+6, "This week") calls `family_shopping.add_items` with each item's
`source` set to `meal:<recipe title>`. If `family_shopping` isn't loaded it
raises a clear error. Returns `{ list_id, item_ids, item_count }`.

Also: `meal_planner.add_to_plan { date, slot, recipe | ref, servings? }` —
a recipe by title (case-insensitive), or a dish by `ref` from the services
below; a catalog recipe is copied into your recipes first.

### Catalog services (for automations and Nestor)

Response-only, with short flat answers a voice assistant can read out. Each
dish carries `ref`, `title`, `kind` (own recipe / catalog recipe / idea),
`countries` (English names), `minutes` when known and, from `suggest`, a
`reason`. Countries can be given as ISO codes or names in English or Polish.
Bad input (an unknown country, an idea passed to `add_to_plan`) raises a
validation error that says why.

| Service | Does |
|---|---|
| `meal_planner.suggest` | `text` (+ `include_ideas`, `countries`, `max_minutes`) → up to 5 dishes with reasons; `picked_by` is `ai` or `word matching`, `note` explains a fallback |
| `meal_planner.random_country` | `only_full_recipes` (default true), `dishes` (1–10) → a random country with dishes, and a few of them |
| `meal_planner.search_catalog` | `query`, `countries`, `tags`, `sources`, `max_minutes`, `limit` (≤25) → `total` + dishes |

**Nestor** calls services through its tiered allowlist, and `meal_planner` is
not on the default "auto" list, so these calls would wait for approval. To let
Nestor answer "what should we eat?" directly, add `meal_planner.suggest`,
`meal_planner.random_country` and `meal_planner.search_catalog` (and, if you
want it to plan meals too, `meal_planner.add_to_plan`) to the **auto** list in
Nestor's options (Settings → Devices & services → Nestor → Configure).

### Events

- `meal_planner_updated` — any change.

## Build & install

```
cd frontend && npm install && npm run build   # -> meal_planner.js (committed)
```

Then install via HACS (above) and add **Meal Assistant** in Settings → Devices & Services.

## Not yet implemented (next passes)

- Recipe photos / galleries (models carry `photo`; no upload endpoint yet).
- Pantry "already have this" checklist before export.
- Nutrition roll-ups per day/week; servings scaler in the recipe view.
- Notifications ("what's for dinner tonight").

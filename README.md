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

### Ingredient aggregation

Quantities scale by `planned servings / recipe servings`. Lines with the same
normalized name **and** unit merge by summing numeric quantities; non-numeric
quantities and incompatible units stay as separate lines.

### Cross-integration contract (→ family_shopping)

`meal_planner.export_to_shopping { start_date?, end_date?, list? }` (defaults:
today..today+6, "This week") calls `family_shopping.add_items` with each item's
`source` set to `meal:<recipe title>`. If `family_shopping` isn't loaded it
raises a clear error. Returns `{ list_id, item_ids, item_count }`.

Also: `meal_planner.add_to_plan { date, slot, recipe, servings? }` (recipe by
title, case-insensitive).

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

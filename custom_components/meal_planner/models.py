"""Data model for the meal planner.

Two record types make up the whole domain:
  * Recipe    — a dish: ingredients, steps, tags, nutrition, timings.
  * PlanEntry — recipe X planned for date + slot (breakfast/lunch/dinner/snack)
                at a chosen number of servings. One entry per date+slot.
"""

from __future__ import annotations

import dataclasses
from dataclasses import dataclass, field
from typing import Any


@dataclass
class Recipe:
    id: str
    title: str
    description: str = ""
    tags: list[str] = field(default_factory=list)
    servings: int = 2  # the base the ingredient quantities are written for
    prep_minutes: int = 0
    cook_minutes: int = 0
    # Each line: {name, quantity, unit, category, optional}. `quantity` stays
    # free-form (number or text like "a pinch"); aggregation sums the numerics.
    ingredients: list[dict[str, Any]] = field(default_factory=list)
    steps: list[str] = field(default_factory=list)
    # Per-serving, all optional: {calories, protein, carbs, fat}.
    nutrition: dict[str, Any] = field(default_factory=dict)
    # Served media paths in gallery order; the first one is the main photo.
    photos: list[str] = field(default_factory=list)
    source_url: str = ""
    # Where the dish comes from: ISO 3166-1 alpha-2 ("PL"), "" = not set.
    country: str = ""
    # Set when the recipe was copied from the catalog: {"ref": "mealdb:52772",
    # "url": ...}. `ref` is how a second "add to plan" finds the copy.
    origin: dict[str, Any] = field(default_factory=dict)
    created_at: str = ""


@dataclass
class PlanEntry:
    id: str
    date: str  # "YYYY-MM-DD"
    slot: str  # "breakfast" | "lunch" | "dinner" | "snack"
    recipe_id: str
    servings: int = 2  # planned servings (scales the ingredient export)


@dataclass
class Tag:
    """One entry in the managed tag vocabulary.

    `name` is the string stored on recipes — it *is* the identity, so a rename
    has to cascade. An empty `color` means "derive it from the name", which is
    what the UI does for any tag that predates the vocabulary.
    """

    name: str
    color: str = ""


def _build(cls: type, data: dict[str, Any]):
    """Construct a dataclass from a dict, ignoring unknown keys (forward-compat)."""
    names = {f.name for f in dataclasses.fields(cls)}
    return cls(**{k: v for k, v in data.items() if k in names})


def _recipe_from_raw(raw: dict[str, Any]) -> Recipe:
    """Build a Recipe, folding the pre-gallery single `photo` key into `photos`."""
    data = dict(raw)
    legacy = str(data.pop("photo", "") or "").strip()
    photos = [str(p).strip() for p in data.get("photos") or [] if str(p).strip()]
    if legacy and not photos:
        photos = [legacy]
    data["photos"] = photos
    return _build(Recipe, data)


@dataclass
class MealData:
    recipes: dict[str, Recipe] = field(default_factory=dict)
    plan: dict[str, PlanEntry] = field(default_factory=dict)
    # The managed tag vocabulary, in display order.
    tags: list[Tag] = field(default_factory=list)
    # Set once the presets have been seeded. Without it, deleting every tag
    # would look identical to a fresh store and the presets would come back.
    tags_seeded: bool = False
    # Set once the English presets of older versions were renamed to Polish.
    localized: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "recipes": {k: dataclasses.asdict(v) for k, v in self.recipes.items()},
            "plan": {k: dataclasses.asdict(v) for k, v in self.plan.items()},
            "tags": [dataclasses.asdict(t) for t in self.tags],
            "tags_seeded": self.tags_seeded,
            "localized": self.localized,
        }

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> MealData:
        return cls(
            recipes={k: _recipe_from_raw(v) for k, v in raw.get("recipes", {}).items()},
            plan={k: _build(PlanEntry, v) for k, v in raw.get("plan", {}).items()},
            tags=[_build(Tag, t) for t in raw.get("tags", [])],
            tags_seeded=bool(raw.get("tags_seeded", False)),
            localized=bool(raw.get("localized", False)),
        )

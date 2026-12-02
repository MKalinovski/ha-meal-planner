"""AI over the recipe catalog, through whatever `ai_task` entity the user has.

Four jobs, each **one** `ai_task.generate_data` call (docs/meal-discover.md §4):
free tiers allow a few dozen calls a day, so nothing here loops over dishes.

  * `async_suggest` — "Na co masz ochotę?": pick up to 5 dishes from a list
    of candidates (already narrowed by the panel's filters) for a sentence in
    Polish. Refs the AI invents are dropped.
  * `async_translate_titles` — Polish titles (+ a time estimate) for a batch
    of TheMealDB dishes; the catalog runs it in the background.
  * `async_translate_recipe` — a TheMealDB recipe in Polish with shopping
    categories, when it is copied into the user's recipes.
  * `async_idea_recipe` — a recipe for a Wikidata idea, which has only a name.

The schemas use probatio where HA has it (2026.10+), like the URL importer.
"""

from __future__ import annotations

from datetime import date
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from .catalog_index import candidate_line
from .countries import COUNTRY_NAMES
from .recipe_import import (
    _EXTRACT_SCHEMA,
    _INGREDIENT_SCHEMA,
    _TEXT,
    _ai_generate,
    _clean_ai_ingredients,
    _number,
    _s,
)

SUGGEST_MAX = 5
TRANSLATE_BATCH = 100

_SUGGEST_SCHEMA = _s.Schema(
    {
        _s.Required(
            "suggestions",
            description=f"Up to {SUGGEST_MAX} dishes from the candidate list, best first",
        ): _s.All(
            [
                _s.Schema(
                    {
                        _s.Required("ref", description="The ref exactly as in the list"): _TEXT,
                        _s.Required(
                            "reason",
                            description="Why it fits, in Polish, one sentence, max 20 words",
                        ): _TEXT,
                    }
                )
            ]
        ),
    }
)

_TRANSLATE_SCHEMA = _s.Schema(
    {
        _s.Required("dishes", description="One entry per input line"): _s.All(
            [
                _s.Schema(
                    {
                        _s.Required("ref", description="The ref exactly as given"): _TEXT,
                        _s.Required("title", description="The dish name in Polish"): _TEXT,
                        _s.Required(
                            "minutes", description="Estimated total time in minutes"
                        ): _number(1, 1440),
                    }
                )
            ]
        ),
    }
)

_RECIPE_PL_SCHEMA = _s.Schema(
    {
        _s.Required("title", description="The dish name in Polish"): _TEXT,
        _s.Required(
            "ingredients",
            description="One entry per input line, same order, same count, names in Polish",
        ): _s.All([_INGREDIENT_SCHEMA]),
        _s.Required("steps", description="The method in Polish, one entry per step"): _s.All(
            [_TEXT]
        ),
    }
)

# Gemini says RESOURCE_EXHAUSTED / 429, OpenAI "rate limit", others "quota".
_RATE_LIMIT_MARKERS = ("429", "resource_exhausted", "rate limit", "ratelimit", "quota", "too many requests")


def is_rate_limited(err: BaseException) -> bool:
    """Whether a failed call hit the provider's limit (so retrying now is pointless)."""
    text = str(err).casefold()
    return any(marker in text for marker in _RATE_LIMIT_MARKERS)


def _season(today: date) -> str:
    return {12: "zima", 1: "zima", 2: "zima", 3: "wiosna", 4: "wiosna", 5: "wiosna",
            6: "lato", 7: "lato", 8: "lato"}.get(today.month, "jesień")


def _country_names(codes: list[str]) -> str:
    return ", ".join(COUNTRY_NAMES.get(code, code) for code in codes) or "unknown"


async def async_suggest(
    hass: HomeAssistant,
    entity_id: str,
    *,
    text: str,
    candidates: list[dict[str, Any]],
    recent_titles: list[str],
    today: date,
) -> list[dict[str, str]]:
    """Up to SUGGEST_MAX `{ref, reason}` from `candidates`, best first.

    Only refs that are in `candidates` survive, each once — a model that
    invents a dish gets ignored rather than shown.
    """
    lines = "\n".join(candidate_line(record) for record in candidates)
    recent = ", ".join(recent_titles) if recent_titles else "nothing recorded"
    instructions = (
        "You help a Polish household decide what to cook.\n"
        f'The user wrote (in Polish): "{text}"\n'
        f"Today is {today.isoformat()} ({_season(today)}). Eaten in the last 7 days "
        f"(avoid repeating these or near copies): {recent}.\n\n"
        f"Choose up to {SUGGEST_MAX} dishes from the candidate list below that fit the "
        "request best. Respect what the user wants and does not want (ingredients, "
        "diet, time, mood, cuisine). Prefer full recipes; pick a line marked IDEA only "
        "when it fits clearly better. Use only refs from the list, exactly as written. "
        "For each, write one short reason in Polish, addressed to the user (\"ty\"). "
        "If nothing fits, return an empty list.\n\n"
        "Candidates — ref | title | countries | kind | main ingredients | minutes "
        "(0 = unknown):\n"
        f"{lines}"
    )
    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="suggest dishes",
        instructions=instructions,
        structure=_SUGGEST_SCHEMA,
    )
    allowed = {record["ref"] for record in candidates}
    out: list[dict[str, str]] = []
    for entry in data.get("suggestions") or []:
        if not isinstance(entry, dict):
            continue
        ref = str(entry.get("ref") or "").strip()
        if ref in allowed and all(s["ref"] != ref for s in out):
            out.append({"ref": ref, "reason": " ".join(str(entry.get("reason") or "").split())[:240]})
        if len(out) == SUGGEST_MAX:
            break
    return out


async def async_translate_titles(
    hass: HomeAssistant, entity_id: str, records: list[dict[str, Any]]
) -> dict[str, dict[str, Any]]:
    """Polish titles and time estimates for a batch: `{ref: {title, minutes}}`.

    Entries for refs outside the batch, or without a title, are dropped; the
    caller retries the rest on its next pass.
    """
    lines = "\n".join(
        f"{record['ref']} | {record['title']} | {_country_names(record.get('countries', []))} | "
        f"{', '.join(record.get('ingredients', [])[:8])}"
        for record in records
    )
    instructions = (
        "Translate these dish names into natural Polish, the way a Polish cookbook or "
        "menu would name them. Keep established foreign names that Poles use as they "
        "are (e.g. pizza, sushi, curry, ramen, tacos, risotto) and decline the rest "
        "properly. Do not add quotes or explanations. Also estimate the total "
        "preparation plus cooking time in minutes for a home cook.\n"
        f"Return exactly {len(records)} entries, one per line, with the ref unchanged.\n\n"
        "ref | name | country | main ingredients:\n"
        f"{lines}"
    )
    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="translate dish titles",
        instructions=instructions,
        structure=_TRANSLATE_SCHEMA,
    )
    wanted = {record["ref"] for record in records}
    out: dict[str, dict[str, Any]] = {}
    for entry in data.get("dishes") or []:
        if not isinstance(entry, dict):
            continue
        ref = str(entry.get("ref") or "").strip()
        title = " ".join(str(entry.get("title") or "").split()).strip("\"'„”")
        if ref not in wanted or not title or len(title) > 120:
            continue
        try:
            minutes = max(0, min(1440, int(float(entry.get("minutes") or 0))))
        except (TypeError, ValueError):
            minutes = 0
        out[ref] = {"title": title, "minutes": minutes}
    return out


async def async_translate_recipe(
    hass: HomeAssistant,
    entity_id: str,
    *,
    title: str,
    raw_lines: list[str],
    steps: list[str],
) -> dict[str, Any]:
    """A TheMealDB recipe in Polish: `{title, ingredients, steps}`.

    Ingredients come back as `Recipe.ingredients` lines with shopping
    categories, one per input line (a different count is refused, as in the
    URL importer, so a silent drop can't shorten the shopping list).
    """
    numbered = "\n".join(f"{i + 1}. {line}" for i, line in enumerate(raw_lines))
    method = "\n".join(f"{i + 1}. {step}" for i, step in enumerate(steps))
    instructions = (
        f'Translate this recipe, "{title}", into Polish for a Polish home cook.\n'
        f"Ingredients ({len(raw_lines)} lines, measure first):\n{numbered}\n\n"
        f"Method:\n{method}\n\n"
        f"Return exactly {len(raw_lines)} ingredients, in the same order: the name in "
        "Polish (what you would write on a shopping list, without preparation such as "
        "'chopped'), quantity, unit, category and optional. Convert cups, ounces and "
        "pounds to grams or millilitres when the conversion is reliable; otherwise keep "
        "the unit. Translate the method faithfully into clear Polish steps; do not add "
        "or drop steps. Give the dish a natural Polish name."
    )
    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="translate recipe to polish",
        instructions=instructions,
        structure=_RECIPE_PL_SCHEMA,
    )
    ingredients = _clean_ai_ingredients(data.get("ingredients"))
    if len(ingredients) != len(raw_lines):
        raise HomeAssistantError(
            f"AI zwróciło {len(ingredients)} składników dla {len(raw_lines)} linii"
        )
    translated_steps = [" ".join(str(s).split()) for s in data.get("steps") or [] if str(s).strip()]
    if not translated_steps and steps:
        raise HomeAssistantError("AI nie zwróciło kroków")
    return {
        "title": " ".join(str(data.get("title") or "").split()) or title,
        "ingredients": ingredients,
        "steps": translated_steps,
    }


async def async_idea_recipe(
    hass: HomeAssistant, entity_id: str, record: dict[str, Any], known_tags: list[str]
) -> dict[str, Any]:
    """A recipe written for a Wikidata idea. Raw AI fields; the caller builds the draft."""
    names = record["title"] + (f" ({record['title_en']})" if record.get("title_en") else "")
    tag_hint = f" Prefer these tags where they fit: {', '.join(known_tags)}." if known_tags else ""
    instructions = (
        f"Write a home-cooking recipe in Polish for the dish {names} from "
        f"{_country_names(record.get('countries', []))}."
        + (f" About the dish: {record['description']}." if record.get("description") else "")
        + "\nUse the traditional, widely known version. Ingredients for 4 servings, in "
        "metric units, names in Polish as on a shopping list. Steps short and concrete. "
        "A one-sentence description of the dish in Polish. Realistic prep and cook "
        f"times. 2-5 short lowercase Polish tags.{tag_hint}"
    )
    data = await _ai_generate(
        hass,
        entity_id=entity_id,
        task_name="recipe from dish idea",
        instructions=instructions,
        structure=_EXTRACT_SCHEMA,
    )
    ingredients = _clean_ai_ingredients(data.get("ingredients"))
    steps = [" ".join(str(s).split()) for s in data.get("steps") or [] if str(s).strip()]
    if not ingredients or not steps:
        raise HomeAssistantError("AI nie napisało składników albo kroków")
    return {**data, "ingredients": ingredients, "steps": steps}


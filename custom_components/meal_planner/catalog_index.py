"""The recipe catalog's data layer: normalize source records, search them.

Pure Python on purpose — no Home Assistant imports — so the normalization and
the search can be exercised against real downloads without a running HA.
`catalog.py` owns the fetching, the files and the lifecycle.

Every record, whatever its source, is one flat dict with the same keys:

    ref          "mealdb:52772" | "wd:Q12345" | "mine:<recipe id>" — stable key
    source       "mealdb" | "wikidata" | "mine"
    title        what the panel shows (Polish when the source has it)
    title_en     the English name, "" when it's the same as `title`
    countries    ISO 3166-1 alpha-2 codes; a dish can belong to several
    tags         Polish tags from the same vocabulary as the user's recipes
    ingredients  ingredient names (English for TheMealDB) — filters + search
    minutes      prep + cook; 0 = unknown (TheMealDB never says)
    thumb        absolute thumbnail URL for catalog records, "" for mine
    photo        stored media path for mine (the panel signs it), else ""
    has_recipe   False for Wikidata "ideas": a dish name, no method

Detail-only keys (`lines`, `steps`, `image`, `youtube`, `source_url`,
`description`, `wiki_url`) live on the same dict and are stripped from search
results by `summary()`.
"""

from __future__ import annotations

import hashlib
import re
from collections import Counter
from collections.abc import Iterable
from typing import Any

from .countries import COUNTRY_ALIASES, COUNTRY_NAMES, country_code, fold

SOURCE_MINE = "mine"
SOURCE_MEALDB = "mealdb"
SOURCE_WIKIDATA = "wikidata"
SOURCES: tuple[str, ...] = (SOURCE_MINE, SOURCE_MEALDB, SOURCE_WIKIDATA)
# Default order of an unsorted listing: own recipes first, ideas last.
_SOURCE_RANK = {source: rank for rank, source in enumerate(SOURCES)}

SUMMARY_KEYS: tuple[str, ...] = (
    "ref",
    "source",
    "title",
    "title_en",
    "countries",
    "tags",
    "minutes",
    # True when `minutes` is an AI estimate (catalog dishes), not the author's.
    "minutes_est",
    "thumb",
    "photo",
    "has_recipe",
    "recipe_id",
)

# ---------------------------------------------------------------------------
# Tags
# ---------------------------------------------------------------------------

# TheMealDB's category -> tags from the panel's Polish vocabulary. The first
# few match the default tags (`DEFAULT_TAGS`), so a filter chip works across
# the user's recipes and the catalog alike.
MEALDB_CATEGORY_TAGS: dict[str, tuple[str, ...]] = {
    "beef": ("wołowina", "mięsne"),
    "chicken": ("drób", "mięsne"),
    "lamb": ("jagnięcina", "mięsne"),
    "goat": ("koźlina", "mięsne"),
    "pork": ("wieprzowina", "mięsne"),
    "seafood": ("ryby i owoce morza",),
    "dessert": ("deser", "słodkie"),
    "breakfast": ("śniadanie",),
    "pasta": ("makaron",),
    "side": ("dodatek",),
    "starter": ("przystawka",),
    "vegetarian": ("wegetariańskie",),
    "vegan": ("wegańskie", "wegetariańskie"),
    "miscellaneous": (),
}

# TheMealDB's free-form `strTags` (CamelCase English). Only the ones that are
# worth a chip; everything else still feeds the search text.
MEALDB_TAG_TAGS: dict[str, tuple[str, ...]] = {
    "soup": ("zupa",),
    "desert": ("deser", "słodkie"),  # sic — the API's most common spelling
    "dessert": ("deser", "słodkie"),
    "sweet": ("słodkie",),
    "treat": ("słodkie",),
    "baking": ("wypieki",),
    "cake": ("wypieki", "słodkie"),
    "breakfast": ("śniadanie",),
    "brunch": ("śniadanie",),
    "snack": ("przekąska",),
    "curry": ("curry",),
    "spicy": ("ostre",),
    "pasta": ("makaron",),
    "vegetarian": ("wegetariańskie",),
    "vegan": ("wegańskie", "wegetariańskie"),
    "fish": ("ryby i owoce morza",),
    "seafood": ("ryby i owoce morza",),
    "shellfish": ("ryby i owoce morza",),
    "stew": ("gulasz",),
    "casserole": ("zapiekanka",),
    "light": ("lekkie",),
    "fruity": ("owocowe",),
    "warming": ("rozgrzewające",),
    "warm": ("rozgrzewające",),
    "bbq": ("grill",),
    "christmas": ("święta",),
    "mainmeal": ("danie główne",),
    "sidedish": ("dodatek",),
}

# Wikidata class (QID) -> tags. Only classes that say something useful; "dish"
# and "type of food or dish" say nothing.
WIKIDATA_CLASS_TAGS: dict[str, tuple[str, ...]] = {
    "Q41415": ("zupa",),
    "Q182940": ("deser", "słodkie"),
    "Q2920963": ("gulasz",),
    "Q13360264": ("wypieki",),
}


def _dedupe(values: Iterable[str]) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    for value in values:
        if value and value not in seen:
            seen.add(value)
            out.append(value)
    return out


# ---------------------------------------------------------------------------
# TheMealDB
# ---------------------------------------------------------------------------

_INGREDIENT_KEY_RE = re.compile(r"^strIngredient(\d+)$")
# "step 1", "STEP 2.", "1.", "2)" on a line of their own — section markers in
# the method text, not steps.
_STEP_MARKER_RE = re.compile(r"^\s*(?:step\s*)?\d{1,2}\s*[.):]?\s*$", re.IGNORECASE)


def _clean(value: Any) -> str:
    return " ".join(str(value or "").split())


def mealdb_steps(text: str) -> list[str]:
    """TheMealDB's `strInstructions` -> ordered steps.

    The method is one string with CRLF paragraph breaks, sometimes with "step 1"
    marker lines between them. Paragraphs are the steps; markers go.
    """
    lines = [_clean(line) for line in re.split(r"\r?\n", str(text or ""))]
    return [line for line in lines if line and not _STEP_MARKER_RE.match(line)]


def mealdb_thumb(image: str) -> str:
    """TheMealDB serves sized variants by suffix; /small is ~12 KB."""
    return f"{image}/small" if image else ""


def normalize_mealdb(meal: dict[str, Any]) -> dict[str, Any] | None:
    """One TheMealDB `meals[]` entry -> a catalog record, or None if unusable."""
    meal_id = _clean(meal.get("idMeal"))
    title = _clean(meal.get("strMeal"))
    if not meal_id or not title:
        return None

    # The country lives in `strArea` ("Polish") on older entries and in
    # `strCountry` ("France") on newer ones.
    country = country_code(meal.get("strArea")) or country_code(meal.get("strCountry"))

    numbered: list[tuple[int, str, str]] = []
    for key, value in meal.items():
        if match := _INGREDIENT_KEY_RE.match(key):
            index = int(match.group(1))
            name = _clean(value)
            if name:
                numbered.append((index, name, _clean(meal.get(f"strMeasure{index}"))))
    lines = [{"name": name, "measure": measure} for _, name, measure in sorted(numbered)]

    category = _clean(meal.get("strCategory"))
    raw_tags = [t.strip() for t in str(meal.get("strTags") or "").split(",") if t.strip()]
    tags = _dedupe(
        [*MEALDB_CATEGORY_TAGS.get(category.casefold(), ())]
        + [tag for raw in raw_tags for tag in MEALDB_TAG_TAGS.get(raw.casefold(), ())]
    )

    image = _clean(meal.get("strMealThumb"))
    return {
        "ref": f"{SOURCE_MEALDB}:{meal_id}",
        "source": SOURCE_MEALDB,
        "title": title,
        "title_en": "",
        "countries": [country] if country else [],
        "category": category,
        "tags": tags,
        "keywords": raw_tags,
        "ingredients": _dedupe(line["name"] for line in lines),
        "minutes": 0,
        "thumb": mealdb_thumb(image),
        "photo": "",
        "has_recipe": True,
        # Detail-only.
        "image": image,
        "lines": lines,
        "steps": mealdb_steps(meal.get("strInstructions") or ""),
        "youtube": _clean(meal.get("strYoutube")),
        "source_url": _clean(meal.get("strSource")),
    }


def normalize_mealdb_all(meals: Iterable[dict[str, Any]]) -> list[dict[str, Any]]:
    """Normalize a whole download, dropping duplicates (letters never overlap,
    but a retry could)."""
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for meal in meals:
        record = normalize_mealdb(meal)
        if record and record["ref"] not in seen:
            seen.add(record["ref"])
            out.append(record)
    return out


# ---------------------------------------------------------------------------
# Wikidata
# ---------------------------------------------------------------------------

# The dish query `catalog.py` sends. Kept here, beside the parser that reads
# its columns. One row per dish: GROUP_CONCAT for the multi-valued columns,
# SAMPLE for the rest. Takes ~30 s on WDQS (limit 60 s).
WIKIDATA_DISH_QUERY = """
SELECT ?dish (GROUP_CONCAT(DISTINCT ?iso; separator=",") AS ?countries)
       (GROUP_CONCAT(DISTINCT ?cls; separator=",") AS ?classes)
       (SAMPLE(?en) AS ?label_en) (SAMPLE(?pl) AS ?label_pl)
       (SAMPLE(?den) AS ?desc_en) (SAMPLE(?dpl) AS ?desc_pl)
       (SAMPLE(?img) AS ?image) (SAMPLE(?plwiki) AS ?wiki_pl) (SAMPLE(?enwiki) AS ?wiki_en)
WHERE {
  { VALUES ?cls { wd:Q746549 wd:Q19861951 wd:Q41415 wd:Q2920963 wd:Q182940 } ?dish wdt:P31 ?cls . }
  UNION
  { VALUES ?cls { wd:Q746549 wd:Q41415 wd:Q2920963 wd:Q182940 wd:Q13360264 } ?dish wdt:P279 ?cls . }
  ?dish wdt:P495 ?country . ?country wdt:P297 ?iso .
  OPTIONAL { ?dish rdfs:label ?en FILTER(lang(?en) = "en") }
  OPTIONAL { ?dish rdfs:label ?pl FILTER(lang(?pl) = "pl") }
  OPTIONAL { ?dish schema:description ?den FILTER(lang(?den) = "en") }
  OPTIONAL { ?dish schema:description ?dpl FILTER(lang(?dpl) = "pl") }
  OPTIONAL { ?dish wdt:P18 ?img }
  OPTIONAL { ?plwiki schema:about ?dish ; schema:isPartOf <https://pl.wikipedia.org/> }
  OPTIONAL { ?enwiki schema:about ?dish ; schema:isPartOf <https://en.wikipedia.org/> }
} GROUP BY ?dish
"""

_QID_RE = re.compile(r"(Q\d+)$")
WIKIMEDIA_THUMB_WIDTH = 320


def _binding(row: dict[str, Any], key: str) -> str:
    value = row.get(key)
    return _clean(value.get("value")) if isinstance(value, dict) else ""


def _capitalize(text: str) -> str:
    # Wikidata labels are lowercase by convention ("bigos"); titles aren't.
    return text[:1].upper() + text[1:]


def commons_image(url: str) -> str:
    """WDQS returns `http://commons…/Special:FilePath/<file>`; serve https."""
    return re.sub(r"^http://", "https://", url) if url else ""


def normalize_wikidata(row: dict[str, Any]) -> dict[str, Any] | None:
    """One SPARQL result row -> a catalog record, or None if it's not worth showing.

    A dish needs a name we can read (Polish or English) and something to look
    at or read (a photo or a Wikipedia article). That cuts ~3800 rows to ~2500
    and drops the ones that would only ever show as a bare foreign word.
    """
    qid_match = _QID_RE.search(_binding(row, "dish"))
    title_pl = _binding(row, "label_pl")
    title_en = _binding(row, "label_en")
    image = commons_image(_binding(row, "image"))
    wiki_url = _binding(row, "wiki_pl") or _binding(row, "wiki_en")
    if not qid_match or not (title_pl or title_en) or not (image or wiki_url):
        return None

    codes = (code.strip().upper() for code in _binding(row, "countries").split(","))
    countries = _dedupe(code for code in codes if code in COUNTRY_NAMES)
    if not countries:
        return None

    classes = [_QID_RE.search(c) for c in _binding(row, "classes").split(",")]
    tags = _dedupe(
        tag
        for match in classes
        if match
        for tag in WIKIDATA_CLASS_TAGS.get(match.group(1), ())
    )

    title = _capitalize(title_pl or title_en)
    english = _capitalize(title_en) if title_en else ""
    return {
        "ref": f"wd:{qid_match.group(1)}",
        "source": SOURCE_WIKIDATA,
        "title": title,
        "title_en": english if english and fold(english) != fold(title) else "",
        "countries": countries,
        "category": "",
        "tags": tags,
        "keywords": [],
        "ingredients": [],
        "minutes": 0,
        "thumb": f"{image}?width={WIKIMEDIA_THUMB_WIDTH}" if image else "",
        "photo": "",
        "has_recipe": False,
        # Detail-only.
        "image": image,
        "description": _binding(row, "desc_pl") or _binding(row, "desc_en"),
        "wiki_url": wiki_url,
    }


def normalize_wikidata_all(payload: dict[str, Any]) -> list[dict[str, Any]]:
    """A SPARQL JSON response -> catalog records."""
    rows = (payload.get("results") or {}).get("bindings") or []
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for row in rows:
        record = normalize_wikidata(row)
        if record and record["ref"] not in seen:
            seen.add(record["ref"])
            out.append(record)
    return out


# ---------------------------------------------------------------------------
# The user's own recipes
# ---------------------------------------------------------------------------


def mine_record(recipe: Any) -> dict[str, Any]:
    """A `Recipe` -> a search record, built per search (recipes change)."""
    country = str(getattr(recipe, "country", "") or "").upper()
    photos = list(getattr(recipe, "photos", []) or [])
    return {
        "ref": f"{SOURCE_MINE}:{recipe.id}",
        "source": SOURCE_MINE,
        "recipe_id": recipe.id,
        "title": recipe.title,
        "title_en": "",
        "countries": [country] if country in COUNTRY_NAMES else [],
        "category": "",
        "tags": list(recipe.tags),
        "keywords": [],
        "ingredients": _dedupe(
            str(line.get("name") or "") for line in recipe.ingredients if isinstance(line, dict)
        ),
        "minutes": int(recipe.prep_minutes or 0) + int(recipe.cook_minutes or 0),
        "thumb": "",
        "photo": photos[0] if photos else "",
        "has_recipe": True,
        "description": recipe.description,
    }


# ---------------------------------------------------------------------------
# Search
# ---------------------------------------------------------------------------


_country_words: dict[str, str] = {}


def country_words(code: str) -> str:
    """Every name the alias table knows for a country, English and Polish.

    So "włochy", "włoska" and "italian" all find an Italian dish. Built on
    first use: ~1600 aliases over ~250 codes.
    """
    if not _country_words:
        grouped: dict[str, list[str]] = {}
        for alias, alias_code in COUNTRY_ALIASES.items():
            grouped.setdefault(alias_code, []).append(alias)
        _country_words.update({c: " ".join(words) for c, words in grouped.items()})
    return _country_words.get(code, "")


def haystack(record: dict[str, Any]) -> str:
    """Everything a free-text query may match, folded once."""
    parts = [
        record.get("title", ""),
        record.get("title_en", ""),
        record.get("category", ""),
        record.get("description", ""),
        *record.get("tags", []),
        *record.get("keywords", []),
        *record.get("ingredients", []),
        *(COUNTRY_NAMES.get(code, "") for code in record.get("countries", [])),
        *(country_words(code) for code in record.get("countries", [])),
    ]
    return fold(" ".join(p for p in parts if p))


def summary(record: dict[str, Any]) -> dict[str, Any]:
    """The light shape a search result carries — no method, no ingredient lines."""
    return {key: record[key] for key in SUMMARY_KEYS if key in record}


def _fold_terms(values: Iterable[str]) -> list[str]:
    return [term for term in (fold(v) for v in values) if term]


def _stable_shuffle_key(seed: int, ref: str) -> bytes:
    return hashlib.blake2b(f"{seed}:{ref}".encode(), digest_size=8).digest()


def search(
    records: Iterable[dict[str, Any]],
    haystacks: dict[str, str],
    *,
    query: str = "",
    countries: Iterable[str] = (),
    tags: Iterable[str] = (),
    sources: Iterable[str] = (),
    include: Iterable[str] = (),
    exclude: Iterable[str] = (),
    max_minutes: int | None = None,
    sort: str = "default",
    seed: int = 0,
    offset: int = 0,
    limit: int = 48,
) -> dict[str, Any]:
    """Filter, facet, sort and page the catalog.

    Semantics, picked so the chips in the panel behave the way they read:
      * `countries`, `sources` — any of (OR). `tags` — all of (AND):
        "wegetariańskie" + "deser" means a vegetarian dessert.
      * `include` — every term must match one of the ingredient names;
        `exclude` — none may. Substring match on folded text, so "chicken"
        finds "Chicken Thighs".
      * `max_minutes` drops records with an unknown time (0): an unknown can't
        be promised to fit.
      * `query` — every word must appear somewhere in the record.

    Facets are counted with every filter applied **except their own**, so the
    map still shows how many dishes the other countries have while one is
    selected — that's what makes clicking around it useful.

    `sort`: "default" (own → full recipes → ideas, then title), "title", or
    "random" — a stable shuffle by `seed`, so paging a random listing doesn't
    repeat or skip.
    """
    want_countries = {c.upper() for c in countries if c}
    want_tags = {fold(t) for t in tags if t}
    want_sources = {s for s in sources if s}
    want_include = _fold_terms(include)
    want_exclude = _fold_terms(exclude)
    words = fold(query).split()

    results: list[tuple[int, dict[str, Any]]] = []
    country_facet: Counter[str] = Counter()
    tag_facet: Counter[str] = Counter()
    source_facet: Counter[str] = Counter()
    tag_labels: dict[str, str] = {}

    for record in records:
        hay = haystacks.get(record["ref"]) or haystack(record)
        if words and not all(word in hay for word in words):
            continue
        if want_include or want_exclude:
            names = [fold(name) for name in record.get("ingredients", [])]
            if not all(any(term in name for name in names) for term in want_include):
                continue
            if any(term in name for term in want_exclude for name in names):
                continue
        if max_minutes is not None and not (0 < record.get("minutes", 0) <= max_minutes):
            continue

        record_tags = {fold(t): t for t in record.get("tags", [])}
        country_ok = not want_countries or bool(want_countries & set(record["countries"]))
        tags_ok = want_tags <= record_tags.keys()
        source_ok = not want_sources or record["source"] in want_sources

        if tags_ok and source_ok:
            country_facet.update(record["countries"])
        if country_ok and source_ok:
            tag_facet.update(record_tags.keys())
            for key, label in record_tags.items():
                tag_labels.setdefault(key, label)
        if country_ok and tags_ok:
            source_facet[record["source"]] += 1

        if country_ok and tags_ok and source_ok:
            score = 0
            if words:
                title = fold(f"{record.get('title', '')} {record.get('title_en', '')}")
                score = sum(2 if word in title else 1 for word in words)
                if title.startswith(words[0]):
                    score += 1
            results.append((score, record))

    if sort == "random":
        results.sort(key=lambda item: _stable_shuffle_key(seed, item[1]["ref"]))
    elif sort == "title":
        results.sort(key=lambda item: fold(item[1].get("title", "")))
    else:
        results.sort(
            key=lambda item: (
                -item[0],
                _SOURCE_RANK.get(item[1]["source"], 9),
                not (item[1].get("thumb") or item[1].get("photo")),
                fold(item[1].get("title", "")),
            )
        )

    offset = max(offset, 0)
    page = results[offset : offset + max(limit, 0)]
    return {
        "items": [summary(record) for _, record in page],
        "total": len(results),
        "offset": offset,
        "facets": {
            "country": dict(country_facet),
            "tag": {tag_labels[key]: count for key, count in tag_facet.most_common()},
            "source": dict(source_facet),
        },
    }


# ---------------------------------------------------------------------------
# Polish titles (AI translations laid over the catalog)
# ---------------------------------------------------------------------------


def translated(record: dict[str, Any], entry: dict[str, Any] | None) -> dict[str, Any]:
    """A catalog record with its stored translation applied.

    The Polish title becomes `title` and the original moves to `title_en`, so
    the listing reads in Polish and the search still finds the English name.
    An estimated time fills `minutes` only where the source has none, flagged
    `minutes_est` so the panel can say "~45 min".
    """
    if not entry:
        return record
    out = dict(record)
    title = " ".join(str(entry.get("title") or "").split())
    if title and fold(title) != fold(record.get("title", "")):
        out["title"] = title
        out["title_en"] = record.get("title", "")
    try:
        minutes = int(entry.get("minutes") or 0)
    except (TypeError, ValueError):
        minutes = 0
    if 0 < minutes <= 24 * 60 and not record.get("minutes"):
        out["minutes"] = minutes
        out["minutes_est"] = True
    return out


# ---------------------------------------------------------------------------
# "Na co masz ochotę?" — candidates for the AI, and the no-AI fallback
# ---------------------------------------------------------------------------


def candidate_line(record: dict[str, Any], *, max_ingredients: int = 10) -> str:
    """One dish as one short line for the AI to choose from.

    `ref | title | countries | kind | main ingredients | minutes`. Ideas are
    marked IDEA: they have a name, not a recipe.
    """
    title = record.get("title", "")
    if record.get("title_en"):
        title = f"{title} ({record['title_en']})"
    kind = ", ".join(
        [*([record["category"]] if record.get("category") else []), *record.get("tags", [])]
    )
    if not record.get("has_recipe"):
        kind = f"IDEA{', ' + kind if kind else ''}"
    fields = [
        record["ref"],
        title,
        ",".join(record.get("countries", [])),
        kind,
        ", ".join(record.get("ingredients", [])[:max_ingredients]),
        str(record.get("minutes") or 0),
    ]
    return " | ".join(field.replace("|", "/").replace("\n", " ") for field in fields)


# Words that say nothing about a dish ("mam ochotę na coś z…").
_STOPWORDS = frozenset(
    fold(word)
    for word in """
    a aby ale bez bo by cos coś czy dla do dzis dziś i ich jak jakis jakiś jakies jakieś
    juz już lub ma mam mamy mi mnie moze może na nam nie niz niż o od ochote ochotę po
    pod przez sie się tak to tylko troche trochę u w we z za ze zeby żeby chce chcę
    chcemy chcialbym chciałbym chcialabym chciałabym cos jest bylo było danie dania
    dzisiaj obiad kolacja sniadanie śniadanie zjesc zjeść zjem zjemy cus
    something with want would like eat dish food some
    """.split()
)


def _stem(word: str) -> str:
    """Polish inflects the ending: "kurczakiem" should find "kurczak", "zupę" "zupa"."""
    if len(word) <= 3:
        return word
    if len(word) <= 5:
        return word[:-1]
    return word[: max(4, len(word) - 3)]


# The catalog is English; a sentence is Polish. Without AI, these let the common
# ingredients and dish words meet: folded Polish stem -> English words.
_PL_EN: dict[str, tuple[str, ...]] = {
    "kurczak": ("chicken",), "kurcz": ("chicken",), "kurak": ("chicken",), "drob": ("chicken",),
    "indyk": ("turkey",), "kaczk": ("duck",), "wolow": ("beef",), "wieprz": ("pork",),
    "jagni": ("lamb",), "baranin": ("lamb", "mutton"), "koz": ("goat",), "boczek": ("bacon",),
    "boczk": ("bacon",), "kielbas": ("sausage",), "szynk": ("ham",), "mies": ("meat",),
    "ryb": ("fish",), "losos": ("salmon",), "tunczyk": ("tuna",), "dorsz": ("cod",),
    "krewet": ("prawn", "shrimp"), "owoce morza": ("seafood",), "malz": ("mussel", "clam"),
    "kalmar": ("squid",), "ryz": ("rice",), "makaron": ("pasta", "noodle", "spaghetti"),
    "ziemniak": ("potato",), "kartof": ("potato",), "ciecierzy": ("chickpea",),
    "soczewic": ("lentil",), "fasol": ("bean",), "groch": ("pea",), "grzyb": ("mushroom",),
    "pieczark": ("mushroom",), "pomidor": ("tomato",), "cebul": ("onion",), "czosn": ("garlic",),
    "marchew": ("carrot",), "marchw": ("carrot",), "kapust": ("cabbage",), "szpinak": ("spinach",),
    "papryk": ("pepper", "paprika"), "baklazan": ("aubergine", "eggplant"),
    "cukini": ("courgette", "zucchini"), "dyni": ("pumpkin", "squash"), "dynia": ("pumpkin", "squash"),
    "brokul": ("broccoli",), "kalafior": ("cauliflower",), "ser": ("cheese",), "jajk": ("egg",),
    "jaj": ("egg",), "mlek": ("milk",), "smietan": ("cream",), "maslo": ("butter",),
    "czekolad": ("chocolate",), "jablk": ("apple",), "banan": ("banana",), "cytryn": ("lemon",),
    "kokos": ("coconut",), "orzech": ("nut", "walnut", "peanut"), "migdal": ("almond",),
    "zup": ("soup",), "gulasz": ("stew",), "ciast": ("cake", "pie"), "deser": ("dessert",),
    "salat": ("salad",), "kanapk": ("sandwich",), "nalesnik": ("pancake",),
    "pikant": ("spicy", "chilli"), "ostr": ("spicy", "chilli"), "slodk": ("sweet",),
    "wegetari": ("vegetarian",), "wegan": ("vegan",), "tofu": ("tofu",), "imbir": ("ginger",),
}


def _english(word: str) -> tuple[str, ...]:
    return tuple(en for key, ens in _PL_EN.items() if word.startswith(key) for en in ens)


def keyword_rank(
    records: Iterable[dict[str, Any]],
    haystacks: dict[str, str],
    text: str,
    *,
    limit: int = 5,
) -> list[tuple[dict[str, Any], list[str]]]:
    """Best word matches for a free sentence — the fallback when there is no AI.

    Unlike `search`, any word may match (a sentence never matches in full).
    A word found in the title counts double. Returns (record, matched words).
    """
    words = [w for w in dict.fromkeys(fold(text).split()) if len(w) >= 3 and w not in _STOPWORDS]
    if not words:
        return []
    # Each word matches by its stem, or by an English equivalent.
    concepts = [(word, (_stem(word), *_english(word))) for word in words]
    scored: list[tuple[int, int, str, dict[str, Any], list[str]]] = []
    for record in records:
        hay = haystacks.get(record["ref"]) or haystack(record)
        title = fold(f"{record.get('title', '')} {record.get('title_en', '')}")
        matched = [word for word, forms in concepts if any(f in hay for f in forms)]
        if not matched:
            continue
        score = sum(
            2 if any(f in title for f in forms) else 1
            for word, forms in concepts
            if word in matched
        )
        scored.append(
            (-score, _SOURCE_RANK.get(record["source"], 9), fold(record.get("title", "")), record, matched)
        )
    scored.sort(key=lambda item: item[:3])
    return [(record, matched) for *_, record, matched in scored[:limit]]

"""Generate custom_components/meal_planner/countries.py from a Wikidata dump.

Usage:
  curl -G https://query.wikidata.org/sparql --data-urlencode query@tools/countries.rq \
       -H "Accept: application/sparql-results+json" -o countries.json
  python3 tools/gen_countries.py countries.json custom_components/meal_planner/countries.py \
      frontend/src/countries.ts
"""
import json, re, sys, unicodedata

src, out = sys.argv[1], sys.argv[2]
rows = json.load(open(src))["results"]["bindings"]

def fold(s):
    s = unicodedata.normalize("NFKD", s.replace("ł", "l").replace("Ł", "L"))
    s = "".join(c for c in s if not unicodedata.combining(c)).casefold()
    s = re.sub(r"^the\s+", "", s)
    return " ".join(re.sub(r"[^\w]+", " ", s).split())

names, numeric = {}, {}
strong, weak = {}, {}
for r in rows:
    iso = r["iso"]["value"]
    if not re.fullmatch(r"[A-Z]{2}", iso):
        continue
    en = r.get("en", {}).get("value", "")
    names.setdefault(iso, en)
    if "num" in r and re.fullmatch(r"\d{3}", r["num"]["value"]):
        numeric.setdefault(iso, r["num"]["value"])
    pl = r.get("plLabel", {}).get("value", "")
    for v in [en, pl] + r.get("dems", {}).get("value", "").split("|"):
        if v:
            strong.setdefault(fold(v), set()).add(iso)
    for v in r.get("alts", {}).get("value", "").split("|"):
        if v and len(v) >= 4 and len(v) <= 40 and not v.islower() and re.fullmatch(r"[\w .,'&()-]+", v):
            weak.setdefault(fold(v), set()).add(iso)

aliases = {}
for k, isos in weak.items():
    if len(isos) == 1 and k not in strong:
        aliases[k] = next(iter(isos))
for k, isos in strong.items():
    if len(isos) == 1:
        aliases[k] = next(iter(isos))
# Hand fixes: demonyms Wikidata spells differently, and ambiguous ones.
manual = {
    "american": "US", "united states": "US", "usa": "US", "british": "GB",
    "english": "GB", "scottish": "GB", "welsh": "GB", "dutch": "NL",
    "filipino": "PH", "kirghiz": "KG", "tadzhik": "TJ", "motswana": "BW",
    "mosotho": "LS", "hong konger": "HK", "icelander": "IS", "surinamer": "SR",
    "ni vanuatu": "VU", "nigerien": "NE", "nigerian": "NG",
    "bosnian herzegovinian": "BA", "antiguan barbudan": "AG",
    "cape verdian": "CV", "maldivan": "MV", "ecuadorean": "EC",
    "guadeloupian": "GP", "djibouti": "DJ", "gibraltar": "GI",
    "dominica": "DM", "dominican": "DO", "czech": "CZ", "slovak": "SK",
    "slovakia": "SK", "korean": "KR", "persian": "IR", "taiwanese": "TW",
    "russian": "RU", "chinese": "CN", "vietnamese": "VN", "turkish": "TR",
    "turkiye": "TR", "macedonian": "MK", "greenlandic": "GL",
    "french": "FR", "ukrainian": "UA", "saudi arabian": "SA", "saudi": "SA",
    "bruneian": "BN", "faroese": "FO", "luxembourger": "LU",
}
for k, v in manual.items():
    aliases[fold(k)] = v
# Polish cuisine adjectives, as sites write `recipeCuisine` ("kuchnia włoska").
cuisine_pl = {
    "polska": "PL", "slaska": "PL", "goralska": "PL", "kaszubska": "PL",
    "podlaska": "PL", "staropolska": "PL", "wloska": "IT", "francuska": "FR",
    "hiszpanska": "ES", "portugalska": "PT", "grecka": "GR", "turecka": "TR",
    "niemiecka": "DE", "austriacka": "AT", "szwajcarska": "CH", "czeska": "CZ",
    "slowacka": "SK", "wegierska": "HU", "ukrainska": "UA", "litewska": "LT",
    "rosyjska": "RU", "bialoruska": "BY", "gruzinska": "GE", "ormianska": "AM",
    "angielska": "GB", "brytyjska": "GB", "szkocka": "GB", "irlandzka": "IE",
    "holenderska": "NL", "belgijska": "BE", "dunska": "DK", "szwedzka": "SE",
    "norweska": "NO", "finska": "FI", "chorwacka": "HR", "serbska": "RS",
    "bulgarska": "BG", "rumunska": "RO", "amerykanska": "US", "kanadyjska": "CA",
    "meksykanska": "MX", "brazylijska": "BR", "argentynska": "AR",
    "peruwianska": "PE", "kubanska": "CU", "jamajska": "JM", "chinska": "CN",
    "japonska": "JP", "koreanska": "KR", "tajska": "TH", "wietnamska": "VN",
    "indyjska": "IN", "indonezyjska": "ID", "filipinska": "PH",
    "malezyjska": "MY", "marokanska": "MA", "tunezyjska": "TN", "egipska": "EG",
    "etiopska": "ET", "nigeryjska": "NG", "libanska": "LB", "izraelska": "IL",
    "iranska": "IR", "perska": "IR", "australijska": "AU",
}
for k, v in cuisine_pl.items():
    aliases[fold(k)] = v
# Ambiguous on purpose: two countries share the demonym.
for k in ("congolese", "channel islander", "guinean"):
    aliases.pop(fold(k), None)
aliases["guinean"] = "GN"

def dump(d):
    lines = [f"    {k!r}: {v!r}," for k, v in sorted(d.items())]
    return "{\n" + "\n".join(lines) + "\n}"

with open(out, "w") as f:
    f.write('''"""Country data for the recipe catalog. GENERATED — do not edit by hand.

Source: Wikidata (CC0) — every item with an ISO 3166-1 alpha-2 code (P297) that
isn't dissolved: English label, ISO numeric (P299), English demonyms (P1549) and
alt labels. Regenerate with `tools/gen_countries.py` (query: `tools/countries.rq`)
when the world changes; hand fixes live in the generator, not here.

* `COUNTRY_NAMES`   alpha-2 -> English name (logs, AI prompts; the panel shows
                    Polish names via `Intl.DisplayNames`).
* `COUNTRY_NUMERIC` alpha-2 -> ISO numeric, the id world-atlas uses for shapes.
* `COUNTRY_ALIASES` folded name/demonym -> alpha-2. TheMealDB mixes "Polish",
                    "France" and "United States"; all of them land here.
"""

from __future__ import annotations

import re
import unicodedata

''')
    f.write(f"COUNTRY_NAMES: dict[str, str] = {dump(names)}\n\n")
    f.write(f"COUNTRY_NUMERIC: dict[str, str] = {dump(numeric)}\n\n")
    f.write(f"COUNTRY_ALIASES: dict[str, str] = {dump(aliases)}\n\n")
    f.write('''
def fold(text: str) -> str:
    """Casefold, strip diacritics and punctuation: "Côte d'Ivoire" -> "cote d ivoire"."""
    text = unicodedata.normalize("NFKD", text.replace("ł", "l").replace("Ł", "L"))
    text = "".join(c for c in text if not unicodedata.combining(c)).casefold()
    text = re.sub(r"^the\\s+", "", text)
    return " ".join(re.sub(r"[^\\w]+", " ", text).split())


# Words around a cuisine name that say nothing about the country.
_CUISINE_NOISE = frozenset(
    "kuchnia kuchni cuisine food dish dishes style traditional tradycyjna "
    "tradycyjne regionalna kitchen".split()
)


def cuisine_country(text: str | None) -> str:
    """`recipeCuisine` ("Kuchnia włoska", "Italian cuisine", "Polska") -> alpha-2."""
    if code := country_code(text):
        return code
    words = [w for w in fold(text or "").split() if w not in _CUISINE_NOISE]
    return COUNTRY_ALIASES.get(" ".join(words), "") if words else ""


def country_code(name: str | None) -> str:
    """A country name or demonym -> ISO alpha-2, or "" when unknown/ambiguous."""
    if not name:
        return ""
    text = name.strip()
    if len(text) == 2 and text.upper() in COUNTRY_NAMES:
        return text.upper()
    return COUNTRY_ALIASES.get(fold(text), "")
''')
if len(sys.argv) > 3:
    with open(sys.argv[3], "w") as f:
        f.write("// GENERATED by tools/gen_countries.py from Wikidata — do not edit by hand.\n")
        f.write("// Names are not here: the panel asks Intl.DisplayNames for Polish ones.\n\n")
        f.write("/** ISO 3166-1 alpha-2 codes a recipe's `country` may hold. */\n")
        f.write("export const COUNTRY_CODES: readonly string[] = [\n")
        codes = sorted(names)
        for i in range(0, len(codes), 12):
            f.write("  " + " ".join(f'"{c}",' for c in codes[i:i + 12]) + "\n")
        f.write("];\n\n")
        f.write("/** alpha-2 -> ISO numeric, the feature id world-atlas uses. */\n")
        f.write("export const COUNTRY_NUMERIC: Readonly<Record<string, string>> = {\n")
        items = sorted(numeric.items())
        for i in range(0, len(items), 8):
            f.write("  " + " ".join(f'{k}: "{v}",' for k, v in items[i:i + 8]) + "\n")
        f.write("};\n")
print(len(names), len(numeric), len(aliases))

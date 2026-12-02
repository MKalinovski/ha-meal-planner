// Meal-planner domain state: mirrors manager.get_state (recipes + plan).

export interface Ingredient {
  name: string;
  quantity: string | number;
  unit: string;
  category: string;
  optional: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  tags: string[];
  servings: number;
  prep_minutes: number;
  cook_minutes: number;
  ingredients: Ingredient[];
  steps: string[];
  nutrition: Record<string, number>;
  /** Served media paths in gallery order; the first is the main photo. */
  photos: string[];
  source_url: string;
  /** ISO 3166-1 alpha-2 ("PL"); "" = not set. */
  country: string;
  /** Set on recipes copied from the catalog: where the copy came from. */
  origin: { ref?: string; url?: string };
  created_at: string;
}

/**
 * What `import_url` gives back: a recipe read off a website but *not* saved.
 * The fields match `add_recipe`'s payload, so it prefills the editor as-is.
 * `photos` are already-stored media paths (the importer downloads the photo),
 * unlike the editor's own photos, which are staged locally until save.
 */
export interface ImportResult {
  /** `origin` only from `catalog_idea_recipe` (the idea it was written for). */
  draft: Omit<Recipe, "id" | "created_at" | "origin"> & { origin?: Recipe["origin"] };
  /** "json-ld" | "microdata" | "ai" — how the recipe was read; "ai_idea" — written by AI for a catalog idea. */
  source: string;
  /** Whether an AI task cleaned up / extracted the recipe (categories, etc.). */
  used_ai: boolean;
  /** Things the user should check: trimmed steps, no AI, missing method. */
  warnings: string[];
}

/** One row of `meal_planner/catalog_search` — own recipes and catalog alike. */
export interface CatalogItem {
  /** "mealdb:52772" | "wd:Q12345" | "mine:<recipe id>" */
  ref: string;
  source: "mine" | "mealdb" | "wikidata";
  title: string;
  title_en: string;
  countries: string[];
  tags: string[];
  /** 0 = unknown (TheMealDB never says, until the AI estimates it). */
  minutes: number;
  /** `minutes` is an AI estimate, shown as "~45 min". */
  minutes_est?: boolean;
  /** Absolute thumbnail URL (catalog); "" for own recipes. */
  thumb: string;
  /** Stored media path (own recipes; sign before showing). */
  photo: string;
  /** False for Wikidata ideas: a dish name, no method. */
  has_recipe: boolean;
  recipe_id?: string;
}

export interface CatalogSourceStatus {
  count: number;
  fetched_at: string | null;
  refreshing: boolean;
  error: string;
}

export interface CatalogStatus {
  enabled: boolean;
  countries: number;
  sources: Record<"mealdb" | "wikidata", CatalogSourceStatus>;
  /** The ai_task entity the catalog uses; "" = none (word matching only). */
  ai_entity: string;
  /** Polish titles for TheMealDB, translated in the background by AI. */
  i18n: { translated: number; total: number; running: boolean; error: string };
}

/** `meal_planner/catalog_suggest` ("Na co masz ochotę?"). */
export interface SuggestResult {
  items: (CatalogItem & { reason: string })[];
  /** False = word matching stood in; `notice` says why. */
  used_ai: boolean;
  notice: string;
  /** Dishes the filters allowed (what the AI chose from). */
  candidates: number;
}

export interface CatalogSearchResult {
  items: CatalogItem[];
  total: number;
  offset: number;
  facets: {
    country: Record<string, number>;
    tag: Record<string, number>;
    source: Record<string, number>;
  };
  status: CatalogStatus;
}

/** `meal_planner/catalog_get`: a search result plus its detail-only fields. */
export interface CatalogRecord extends CatalogItem {
  /** TheMealDB category ("Seafood"); "" otherwise. */
  category?: string;
  /** Full-size image URL (catalog). */
  image?: string;
  /** TheMealDB ingredient lines, measure as written ("800g", "1 pinch"). */
  lines?: { name: string; measure: string }[];
  steps?: string[];
  youtube?: string;
  source_url?: string;
  /** Wikidata: a one-line description; own recipes: the recipe's description. */
  description?: string;
  wiki_url?: string;
  /** Own recipes only: the recipe itself. */
  recipe?: Recipe;
}

/** `meal_planner/catalog_adopt`: the own recipe that now stands for a catalog dish. */
export interface AdoptResult {
  recipe_id: string;
  /** False when an earlier copy was reused. */
  created: boolean;
  used_ai: boolean;
  warnings: string[];
}

export interface PlanEntry {
  id: string;
  date: string; // YYYY-MM-DD
  slot: string;
  recipe_id: string;
  servings: number;
}

/** One entry in the managed tag vocabulary. `name` is the identity. */
export interface Tag {
  name: string;
  /** Empty means "derive the color from the name". */
  color: string;
  /** How many recipes carry it — the backend refuses to delete a tag in use. */
  usage: number;
}

/** One merged shopping line from `meal_planner/aggregate`. */
export interface AggregateItem {
  /** Stable "name|unit" identity — what `export_to_shopping.exclude` takes. */
  key: string;
  name: string;
  quantity: string | number;
  unit: string;
  category: string;
  sources: string[];
}

export interface MealState {
  recipes: Recipe[];
  plan: PlanEntry[];
  tags: Tag[];
}

export const EMPTY_STATE: MealState = { recipes: [], plan: [], tags: [] };

export function recipesSorted(state: MealState): Recipe[] {
  return [...state.recipes].sort((a, b) => a.title.localeCompare(b.title));
}

export function recipeById(state: MealState, id: string): Recipe | undefined {
  return state.recipes.find((r) => r.id === id);
}

/** Every tag used by any recipe, de-duplicated and sorted. */
export function allTags(state: MealState): string[] {
  return [...new Set(state.recipes.flatMap((r) => r.tags))].sort();
}

/**
 * Tags offered in the filter bar: the managed vocabulary in its own order,
 * then any tag a recipe still carries that isn't in the vocabulary — so a tag
 * that predates the vocabulary stays filterable instead of quietly vanishing.
 */
export function filterableTags(state: MealState): string[] {
  const vocab = state.tags.map((t) => t.name);
  const known = new Set(vocab.map((n) => n.toLowerCase()));
  const strays = allTags(state).filter((t) => !known.has(t.toLowerCase()));
  return [...vocab, ...strays];
}

/** The color for a tag string: the vocabulary's override, else derived. */
export function tagColor(state: MealState, name: string): string {
  const known = state.tags.find((t) => t.name.toLowerCase() === name.toLowerCase());
  return known?.color || colorFor(name);
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** ISO dates for today..today+6. */
export function weekDates(): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    out.push(isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)));
  }
  return out;
}

export function planFor(state: MealState, date: string, slot: string): PlanEntry | undefined {
  return state.plan.find((e) => e.date === date && e.slot === slot);
}

export function dayLabel(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("pl", { weekday: "short", month: "short", day: "numeric" });
}

/** "Today" / "Tomorrow" / weekday name, for the planner's day cards. */
export function relativeDayLabel(iso: string, index: number): string {
  if (index === 0) return "Dziś";
  if (index === 1) return "Jutro";
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("pl", { weekday: "long" });
}

/** "Jul 10" — the small date under a planner day label. */
export function shortDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("pl", { month: "short", day: "numeric" });
}

/** Trim float noise for display: 2.0 -> "2", 1.333 -> "1.3". */
export function fmtQty(n: number): string {
  const r = Math.round(n * 10) / 10;
  return String(r);
}

/**
 * Join an amount and its unit, without saying the unit twice. Free-text
 * quantities often already carry it ("a pinch" + unit "pinch"), and "a pinch
 * pinch" is not something anyone wants to read on a shopping list.
 */
function withUnit(quantity: string, unit: string): string {
  if (!unit) return quantity;
  if (!quantity) return unit;
  const q = quantity.toLowerCase();
  const u = unit.toLowerCase();
  return q === u || q.endsWith(` ${u}`) ? quantity : `${quantity} ${unit}`;
}

/**
 * A quantity scaled to `servings`. Non-numeric quantities ("a pinch") are
 * inherently unscalable, so they pass straight through — same rule the backend
 * aggregator uses, which keeps the detail view and the shopping list agreeing.
 */
export function scaledQuantity(ing: Ingredient, scale: number): string {
  const raw = String(ing.quantity).trim();
  const n = typeof ing.quantity === "number" ? ing.quantity : Number(raw);
  const text = raw === "" || Number.isNaN(n) ? raw : fmtQty(n * scale);
  return withUnit(text, ing.unit);
}

/** How a merged shopping line renders its amount. */
export function aggregateQuantity(item: AggregateItem): string {
  return withUnit(String(item.quantity).trim(), item.unit);
}

const NUTRIENTS: Array<[key: string, label: string]> = [
  ["calories", "kcal"],
  ["protein", "białko g"],
  ["carbs", "węglowodany g"],
  ["fat", "tłuszcz g"],
];

/** Nutrition tiles present on this recipe; empty when it has no data at all. */
export function nutritionTiles(recipe: Recipe): Array<{ label: string; value: number }> {
  return NUTRIENTS.filter(([k]) => typeof recipe.nutrition?.[k] === "number").map(([k, label]) => ({
    label,
    value: recipe.nutrition[k],
  }));
}

// Deterministic accent colors for tags, categories and photo placeholders. These
// are decorative identity colors (like avatar colors), not theme colors — every
// structural color in the UI still comes from an HA CSS custom property.
export const PALETTE = [
  "#4fd1c5",
  "#7c93ff",
  "#ff8a65",
  "#ba68c8",
  "#ffca42",
  "#81c784",
  "#4fc3f7",
  "#f06292",
  "#90a4ae",
];
export const ON_ACCENT = "#0d1013";

export function colorFor(key: string): string {
  if (!key) return PALETTE[PALETTE.length - 1];
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}

/** Polish plural: 1 porcja, 2–4 porcje, 5+ porcji (12–14 too). */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const h = n % 100;
  return n === 1 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}


import { html, css, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { HaBaseElement } from "./ha/base-element";
import { sharedStyles } from "./ha/styles";
import { callBackend, signMedia, subscribeCatalog, subscribeState, uploadPhoto } from "./ha/ws";
import type { UnsubscribeFunc } from "./ha/types";
import { SLOTS } from "./const";
import {
  EMPTY_STATE,
  ON_ACCENT,
  PALETTE,
  aggregateQuantity,
  colorFor,
  filterableTags,
  nutritionTiles,
  planFor,
  recipeById,
  recipesSorted,
  relativeDayLabel,
  scaledQuantity,
  shortDate,
  tagColor,
  weekDates,
  type AdoptResult,
  type AggregateItem,
  type CatalogItem,
  type CatalogRecord,
  type CatalogSearchResult,
  type CatalogStatus,
  type SuggestResult,
  type ImportResult,
  type MealState,
  type Recipe,
  plural,
} from "./state";
import { countryFlag, countryLabel, countryName, countryOptions } from "./country";
import "./world-map";
import type { CountryClickDetail } from "./world-map";

type Tab = "recipes" | "discover" | "planner" | "shopping";
const TABS: Tab[] = ["recipes", "discover", "planner", "shopping"];
const TAB_LABEL: Record<Tab, string> = {
  recipes: "Przepisy",
  discover: "Odkrywaj",
  planner: "Plan",
  shopping: "Zakupy",
};

type CatalogSource = CatalogItem["source"];
type DiscoverSort = "default" | "title" | "random";

/** The Odkrywaj tab's filters; every field maps onto a `catalog_search` param. */
interface DiscoverFilters {
  countries: string[];
  tags: string[];
  sources: CatalogSource[];
  /** Ingredient terms that must all appear / none may appear. */
  include: string[];
  exclude: string[];
  /** 0 = any time. */
  maxMinutes: number;
  sort: DiscoverSort;
  seed: number;
}

const blankFilters = (): DiscoverFilters => ({
  countries: [],
  tags: [],
  sources: [],
  include: [],
  exclude: [],
  maxMinutes: 0,
  sort: "default",
  seed: dailySeed(),
});

/** "ryby i owoce morza" -> "Ryby i owoce morza" (CSS capitalize would do every word). */
const capFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Same shuffle all day, so the listing doesn't jump around on every visit. */
function dailySeed(): number {
  return Math.floor(Date.now() / 86_400_000);
}

const DISCOVER_PAGE = 48;
/** Countries in the chip strip under the map before "więcej". */
const STRIP_COUNTRIES = 14;
/** "Losuj kraj" skips this many recent draws. */
const ROLL_MEMORY = 5;

const STORE_PREFIX = "meal_planner.discover.";
/** A small UI preference from localStorage; private mode or a full disk just means defaults. */
function readPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function writePref(key: string, value: unknown): void {
  try {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Not remembered; nothing else depends on it.
  }
}
const WIDE = window.matchMedia?.("(min-width: 640px)").matches ?? true;
const TOUCH = window.matchMedia?.("(pointer: coarse)").matches ?? false;
/** Tag chips shown before "więcej". */
const DISCOVER_TAGS_FOLDED = 10;

const SOURCE_FILTERS: { key: CatalogSource; label: string }[] = [
  { key: "mine", label: "Moje" },
  { key: "mealdb", label: "Przepisy" },
  { key: "wikidata", label: "Pomysły" },
];
const SOURCE_BADGE: Record<CatalogSource, string> = {
  mine: "Mój",
  mealdb: "Przepis",
  wikidata: "Pomysł",
};
const TIME_OPTIONS = [0, 15, 30, 45, 60, 90];

type Sheet =
  | { kind: "detail"; recipeId: string }
  /** Choose a recipe for a known day+slot (planner "+ Add meal"). */
  | { kind: "pick"; date: string; slot: string }
  /** Choose a day+slot for a known recipe (detail "Add to plan"). */
  | { kind: "place"; recipeId: string }
  /** Choose a day+slot for a catalog dish; it is copied only once one is picked. */
  | { kind: "placeCatalog"; item: CatalogItem }
  /** A catalog dish or idea (Odkrywaj). Own recipes open "detail" instead. */
  | { kind: "dish"; item: CatalogItem }
  | { kind: "add" }
  | { kind: "cook"; recipeId: string }
  | { kind: "settings" }
  | null;

/** A photo staged in the add-recipe sheet: not uploaded until the recipe saves. */
interface DraftPhoto {
  file: File;
  /** Object URL for the local preview; revoked when the draft is discarded. */
  url: string;
}

interface IngredientDraft {
  name: string;
  quantity: string;
  unit: string;
  category: string;
}

interface Draft {
  title: string;
  tags: string[];
  servings: number;
  photos: DraftPhoto[];
  ingredients: IngredientDraft[];
  stepsText: string;

  /**
   * Filled by a URL import and carried straight through to `add_recipe`. The
   * editor has no fields for these, but an import that found them shouldn't
   * silently throw them away.
   */
  description: string;
  prepMinutes: number;
  cookMinutes: number;
  nutrition: Record<string, number>;
  sourceUrl: string;
  /** ISO alpha-2, "" = not set. Prefilled from the site's cuisine on import. */
  country: string;
  /** Photos the importer already stored server-side, as served paths. */
  importedPhotos: string[];
  /** A recipe the AI wrote for a catalog idea remembers which one. */
  origin: { ref?: string; url?: string };
}

const SLOT_LABELS: Record<string, string> = {
  breakfast: "Śniadanie",
  lunch: "Obiad",
  dinner: "Kolacja",
  snack: "Przekąska",
};

const EXPORT_LIST = "Ten tydzień";

/** How `import_url` read the recipe, said in words rather than jargon. */
const SOURCE_LABELS: Record<string, string> = {
  "json-ld": "dane przepisu",
  microdata: "znaczniki przepisu",
  ai: "tekst, przez AI",
};

/**
 * Pull a human message out of a rejection. `hass.callWS` rejects with a plain
 * `{code, message}` object rather than an Error, so `String(err)` on it yields
 * "[object Object]" — which is how the backend's reason gets lost.
 */
function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return String(err);
}

const blankIngredient = (): IngredientDraft => ({
  name: "",
  quantity: "",
  unit: "",
  category: "",
});

const blankDraft = (): Draft => ({
  title: "",
  tags: [],
  servings: 2,
  photos: [],
  ingredients: [blankIngredient()],
  stepsText: "",
  description: "",
  prepMinutes: 0,
  cookMinutes: 0,
  nutrition: {},
  sourceUrl: "",
  country: "",
  importedPhotos: [],
  origin: {},
});

const icon = (path: string, width = 20, strokeWidth = 2.2) => html`
  <svg
    viewBox="0 0 24 24"
    width=${width}
    height=${width}
    fill="none"
    stroke="currentColor"
    stroke-width=${strokeWidth}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d=${path}></path>
  </svg>
`;

const SEARCH_ICON = html`
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7"></circle>
    <path d="M21 21l-4.3-4.3"></path>
  </svg>
`;

const ICON_CLOSE = "M6 6l12 12M18 6L6 18";
const ICON_FILTER = "M4 6h16M7 12h10M10 18h4";
const ICON_GLOBE =
  "M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 010 18M12 3a14 14 0 000 18";
const ICON_DOWN = "M6 9l6 6 6-6";
const ICON_UP = "M6 15l6-6 6 6";
const ICON_SHUFFLE = "M16 4h4v4M4 20l16-16M20 16v4h-4M15 15l5 5M4 4l5 5";
const ICON_PLUS = "M12 5v14M5 12h14";
const ICON_MINUS = "M19 13H5v-2h14v2Z";
const ICON_CHECK = "M4 12.5l5 5L20 6.5";
const ICON_PREV = "M15 6l-6 6 6 6";
const ICON_NEXT = "M9 6l6 6-6 6";
const ICON_TRASH = "M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3";
const ICON_PENCIL = "M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4";
const ICON_GEAR =
  "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z";

/**
 * The Meals app: a recipe box, a 7-day planner, and a shopping review that
 * merges the week's ingredients and exports the remainder to family_shopping.
 * State streams live from the backend, so two phones stay in sync.
 */
export class MealPlannerPanel extends HaBaseElement {
  @property({ attribute: false }) public narrow = false;

  @state() private _state: MealState = EMPTY_STATE;
  @state() private _tab: Tab = "recipes";
  @state() private _sheet: Sheet = null;
  @state() private _toast = "";

  // Recipes tab
  @state() private _query = "";
  @state() private _tagFilter = "";

  // Recipe picker sheet
  @state() private _pickerQuery = "";
  @state() private _pickerTag = "";
  /** Catalog dishes offered under the own recipes in the picker. */
  @state() private _pickerCatalog: CatalogItem[] = [];
  @state() private _pickerCatalogTotal = 0;
  @state() private _pickerCatalogLoading = false;
  /** The first catalog download is running: say so instead of "nothing found". */
  @state() private _catalogDownloading = false;
  /** The catalog dish being copied into own recipes right now ("" = none). */
  @state() private _adoptingRef = "";

  // Odkrywaj tab
  @state() private _dQuery = "";
  @state() private _dFilters: DiscoverFilters = blankFilters();
  @state() private _dItems: CatalogItem[] = [];
  @state() private _dTotal = 0;
  @state() private _dFacets: CatalogSearchResult["facets"] | null = null;
  @state() private _dStatus: CatalogStatus | null = null;
  @state() private _dLoading = false;
  /** A search failed outright (not "nothing matched"). */
  @state() private _dError = "";
  @state() private _dFiltersOpen = WIDE;
  @state() private _dMapOpen: boolean = readPref("mapOpen", WIDE);
  /** "Losuj kraj" draws only among countries with full recipes. */
  @state() private _dFullOnly: boolean = readPref("fullOnly", true);
  /** Tell the map to zoom to and pulse a country; `seq` repeats the same one. */
  @state() private _dFocus: { code: string; seq: number } | null = null;
  /** The country "Losuj kraj" picked; its banner shows while it is the filter. */
  @state() private _dRolled = "";
  @state() private _dRolling = false;
  @state() private _dAllCountries = false;

  // "Na co masz ochotę?"
  @state() private _askText = "";
  /** Also let the AI pick Wikidata ideas (dishes without a recipe). */
  @state() private _askIdeas = false;
  @state() private _asking = false;
  @state() private _askResult: SuggestResult | null = null;
  /** The idea whose recipe the AI is writing ("" = none). */
  @state() private _writingRef = "";
  @state() private _dAllTags = false;
  @state() private _dIncludeDraft = "";
  @state() private _dExcludeDraft = "";

  // Catalog dish sheet
  @state() private _dish: CatalogRecord | null = null;
  @state() private _dishError = "";

  // Recipe detail sheet
  @state() private _detailServings: number | null = null;
  @state() private _galleryIndex = 0;
  @state() private _busy = false;

  // Add-recipe sheet
  @state() private _draft: Draft = blankDraft();

  // ---- recipe import (add sheet) ----
  @state() private _importUrl = "";
  @state() private _importing = false;
  @state() private _importSource = "";
  @state() private _importUsedAi = false;
  @state() private _importWarnings: string[] = [];

  // Cook mode
  @state() private _cookStep = 0;
  @state() private _screenAwake = false;

  // Tag settings sheet
  @state() private _newTag = "";
  @state() private _editingTag: { name: string; draft: string } | null = null;

  // Shopping tab
  @state() private _items: AggregateItem[] = [];
  @state() private _checked: string[] = [];
  @state() private _exporting = false;

  /** Stored photo path -> signed URL an <img> can load. */
  @state() private _signed: Record<string, string> = {};

  private _unsub?: Promise<UnsubscribeFunc>;
  private _toastTimer?: number;
  private _pickerTimer?: number;
  /** Bumped per catalog search, so a slow reply can't overwrite a newer one. */
  private _pickerSeq = 0;
  private _dTimer?: number;
  /** Same guard as `_pickerSeq`, for the Odkrywaj listing. */
  private _dSeq = 0;
  /** Own recipes the last Odkrywaj search saw; a change re-runs the search. */
  private _dRecipeCount = -1;
  private _catalogUnsub?: Promise<UnsubscribeFunc>;
  /** Translated titles the listing was last built with; more = search again. */
  private _dTranslated = -1;
  private _wakeLock?: { release: () => Promise<void> } | null;
  private _week = weekDates();

  // ---- lifecycle --------------------------------------------------------

  public override connectedCallback(): void {
    super.connectedCallback();
    this._maybeSubscribe();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    void this._unsub?.then((u) => u());
    this._unsub = undefined;
    void this._catalogUnsub?.then((u) => u());
    this._catalogUnsub = undefined;
    clearTimeout(this._toastTimer);
    clearTimeout(this._pickerTimer);
    clearTimeout(this._dTimer);
    void this._releaseWakeLock();
    this._discardDraftPhotos();
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass")) this._maybeSubscribe();
  }

  private _maybeSubscribe(): void {
    if (!this.hass || this._unsub) return;
    this._unsub = subscribeState<MealState>(this.hass, (s) => this._onState(s));
  }

  private _onState(next: MealState): void {
    this._state = next;
    void this._signPhotos(next);
    // The plan drives the shopping list, so a change from any device re-merges it.
    if (this._tab === "shopping") void this._loadAggregate();
    // A recipe saved or copied elsewhere belongs in the listing (own recipes are part of it).
    if (this._tab === "discover" && next.recipes.length !== this._dRecipeCount) {
      this._queueDiscover(0);
    }
  }

  /** Sign any photo path we haven't signed yet, so <img> tags can load them. */
  private async _signPhotos(state: MealState): Promise<void> {
    if (!this.hass) return;
    const missing = state.recipes.flatMap((r) => r.photos).filter((p) => !(p in this._signed));
    if (!missing.length) return;
    try {
      const urls = await signMedia(this.hass, [...new Set(missing)]);
      this._signed = { ...this._signed, ...urls };
    } catch {
      // Leave them unsigned; the UI falls back to a placeholder tile.
    }
  }

  private _call(command: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.hass) return Promise.resolve(undefined);
    return callBackend(this.hass, command, params);
  }

  private _showToast(message: string): void {
    clearTimeout(this._toastTimer);
    this._toast = message;
    const ms = Math.max(2600, message.length * 55);
    this._toastTimer = window.setTimeout(() => (this._toast = ""), ms);
  }

  private _closeSheet = (): void => {
    if (this._sheet?.kind === "add") this._discardDraftPhotos();
    if (this._sheet?.kind === "cook") void this._releaseWakeLock();
    this._sheet = null;
    this._busy = false;
  };

  // ---- photo helpers ----------------------------------------------------

  /** Open the OS file picker. Resolves empty if the user cancels. */
  private _pickFiles(multiple: boolean): Promise<File[]> {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.multiple = multiple;
      input.addEventListener("change", () => resolve([...(input.files ?? [])]), { once: true });
      input.addEventListener("cancel", () => resolve([]), { once: true });
      input.click();
    });
  }

  private _discardDraftPhotos(): void {
    this._draft.photos.forEach((p) => URL.revokeObjectURL(p.url));
  }

  /** The <img> for a stored photo, or a striped placeholder tile. */
  private _photo(path: string | undefined, seed: string, alt: string): TemplateResult {
    const url = path ? this._signed[path] : undefined;
    if (url) return html`<img class="photo" src=${url} alt=${alt} loading="lazy" />`;
    const c = colorFor(seed);
    const stripes = `repeating-linear-gradient(135deg, ${c}, ${c} 12px,
      color-mix(in srgb, ${c} 78%, #000) 12px, color-mix(in srgb, ${c} 78%, #000) 24px)`;
    return html`<div class="photo placeholder" style=${styleMap({ background: stripes })}></div>`;
  }

  private _tagPill(tag: string): TemplateResult {
    return html`<span
      class="tag"
      style=${styleMap({ background: tagColor(this._state, tag), color: ON_ACCENT })}
      >${tag}</span
    >`;
  }

  // ---- derived ----------------------------------------------------------

  private get _detailRecipe(): Recipe | undefined {
    return this._sheet?.kind === "detail" || this._sheet?.kind === "place"
      ? recipeById(this._state, this._sheet.recipeId)
      : undefined;
  }

  private _filtered(query: string, tag: string): Recipe[] {
    const q = query.trim().toLowerCase();
    return recipesSorted(this._state).filter(
      (r) =>
        (!tag || r.tags.includes(tag)) &&
        (!q || r.title.toLowerCase().includes(q) || r.tags.some((t) => t.includes(q))),
    );
  }

  private _meta(r: Recipe): string {
    const minutes = r.prep_minutes + r.cook_minutes;
    const servings = `${r.servings} ${plural(r.servings, "porcja", "porcje", "porcji")}`;
    return [countryLabel(r.country), servings, minutes ? `${minutes} min` : ""]
      .filter(Boolean)
      .join(" · ");
  }

  /** A country dropdown; `onChange` gets the alpha-2 code or "" for none. */
  private _countrySelect(
    value: string,
    onChange: (code: string) => void,
    label: string,
  ): TemplateResult {
    return html`<select
      class="input country-select"
      aria-label=${label}
      @change=${(e: Event) => onChange((e.target as HTMLSelectElement).value)}
    >
      <option value="" ?selected=${!value}>— nie wybrano —</option>
      ${countryOptions().map(
        (o) =>
          html`<option value=${o.code} ?selected=${o.code === value}>
            ${countryFlag(o.code)} ${o.name}
          </option>`,
      )}
    </select>`;
  }

  /** Only keep ticks for lines that still exist in the current merge. */
  private get _activeChecked(): string[] {
    const keys = new Set(this._items.map((i) => i.key));
    return this._checked.filter((k) => keys.has(k));
  }

  // ---- render -----------------------------------------------------------

  protected override render(): TemplateResult {
    return html`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Posiłki</div>
        <button
          class="icon-btn header-btn"
          title="Zarządzaj tagami"
          aria-label="Zarządzaj tagami"
          @click=${() => this._openSettings()}
        >
          ${icon(ICON_GEAR, 22, 2)}
        </button>
      </div>

      <div class="tabs" role="tablist">
        ${TABS.map(
          (t) => html`<button
            class=${classMap({ tab: true, active: this._tab === t })}
            role="tab"
            aria-selected=${this._tab === t}
            @click=${() => this._selectTab(t)}
          >
            ${TAB_LABEL[t]}
          </button>`,
        )}
      </div>

      <div class="content">
        <div class=${classMap({ inner: true, wide: this._tab === "discover" })}>
          ${this._tab === "recipes"
            ? this._renderRecipes()
            : this._tab === "discover"
              ? this._renderDiscover()
              : this._tab === "planner"
                ? this._renderPlanner()
                : this._renderShopping()}
        </div>
      </div>

      ${this._tab === "shopping" && this._items.length ? this._renderExportBar() : nothing}
      ${this._tab === "recipes" && !this._sheet ? this._renderFab() : nothing}
      ${this._sheet && this._sheet.kind !== "cook"
        ? html`<div class="backdrop" @click=${this._closeSheet}></div>`
        : nothing}
      ${this._renderSheet()}
      ${this._toast ? html`<div class="toast" role="status">${this._toast}</div>` : nothing}
    `;
  }

  private _selectTab(tab: Tab): void {
    this._tab = tab;
    this._sheet = null;
    if (tab === "shopping") void this._loadAggregate();
    // First visit, or the catalog was still downloading when the tab was left.
    const stale = this._dFacets === null || (this._dStatus && this._catalogBusy(this._dStatus));
    if (tab === "discover" && stale) void this._searchDiscover();
    if (tab === "discover") this._watchCatalog();
  }

  private _renderFab(): TemplateResult {
    return html`<button
      class="fab"
      title="Dodaj przepis"
      aria-label="Dodaj przepis"
      @click=${() => {
        this._draft = blankDraft();
        this._resetImport();
        this._sheet = { kind: "add" };
      }}
    >
      ${icon(ICON_PLUS, 24, 2.6)}
    </button>`;
  }

  // ---- recipes tab ------------------------------------------------------

  private _renderRecipes(): TemplateResult {
    const recipes = this._filtered(this._query, this._tagFilter);
    return html`
      <div class="search">
        ${SEARCH_ICON}
        <input
          placeholder="Szukaj przepisów…"
          aria-label="Szukaj przepisów"
          .value=${this._query}
          @input=${(e: Event) => (this._query = (e.target as HTMLInputElement).value)}
        />
      </div>

      ${this._renderChips(filterableTags(this._state), this._tagFilter, (t) => (this._tagFilter = t))}

      ${recipes.length === 0
        ? html`<div class="empty">
            ${this._state.recipes.length === 0
              ? html`Nie ma jeszcze przepisów. Kliknij <b>+</b>, aby dodać pierwszy.`
              : html`Żaden przepis nie pasuje do filtrów.`}
          </div>`
        : html`<div class="recipe-grid">
            ${recipes.map(
              (r) => html`
                <div
                  class="recipe-card"
                  role="button"
                  tabindex="0"
                  @click=${() => this._openDetail(r)}
                  @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._openDetail(r)}
                >
                  ${this._photo(r.photos[0], r.id, r.title)}
                  <div class="recipe-body">
                    <div class="recipe-title">${r.title}</div>
                    <div class="sub">${this._meta(r)}</div>
                    <div class="tags">${r.tags.slice(0, 3).map((t) => this._tagPill(t))}</div>
                  </div>
                </div>
              `,
            )}
          </div>`}
    `;
  }

  private _renderChips(
    tags: string[],
    selected: string,
    onSelect: (tag: string) => void,
  ): TemplateResult | typeof nothing {
    if (!tags.length) return nothing;
    return html`<div class="chips">
      ${[{ key: "", label: "Wszystkie" }, ...tags.map((t) => ({ key: t, label: t }))].map(
        (c) => html`<button
          class=${classMap({ chip: true, active: selected === c.key })}
          @click=${() => onSelect(selected === c.key ? "" : c.key)}
        >
          ${c.label}
        </button>`,
      )}
    </div>`;
  }

  private _openDetail(r: Recipe): void {
    this._sheet = { kind: "detail", recipeId: r.id };
    this._detailServings = r.servings;
    this._galleryIndex = 0;
  }

  // ---- odkrywaj tab -----------------------------------------------------

  private get _dActiveCount(): number {
    const f = this._dFilters;
    return (
      f.countries.length +
      f.tags.length +
      f.sources.length +
      f.include.length +
      f.exclude.length +
      (f.maxMinutes ? 1 : 0)
    );
  }

  private _patchFilters(patch: Partial<DiscoverFilters>): void {
    this._dFilters = { ...this._dFilters, ...patch };
    // The map stops pointing at a drawn country once it's no longer the filter.
    if (this._dFocus && !this._dFilters.countries.includes(this._dFocus.code)) this._dFocus = null;
    this._queueDiscover(0);
  }

  /** Map click / country chip: show just this country; again = show all. Shift etc. adds. */
  private _pickCountry(code: string, add = false): void {
    const current = this._dFilters.countries;
    let countries: string[];
    if (add) countries = current.includes(code) ? current.filter((c) => c !== code) : [...current, code];
    else countries = current.length === 1 && current[0] === code ? [] : [code];
    this._patchFilters({ countries });
  }

  /**
   * Draw a cuisine among the countries that have dishes under the current filters,
   * skipping the last few draws. With "tylko pełne przepisy" the pool (and then the
   * listing) is limited to own and TheMealDB recipes.
   */
  private async _rollCountry(): Promise<void> {
    if (this._dRolling) return;
    this._dRolling = true;
    try {
      const f = this._dFilters;
      const full = this._dFullOnly;
      const sources: CatalogSource[] = full ? ["mine", "mealdb"] : f.sources;
      let counts = this._dFacets?.country ?? {};
      const sameSources = sources.length === f.sources.length && sources.every((s) => f.sources.includes(s));
      if (!sameSources || !this._dFacets) {
        const res = (await this._call("catalog_search", {
          ...this._searchParams({ ...f, sources }),
          limit: 0,
        })) as CatalogSearchResult | undefined;
        counts = res?.facets.country ?? {};
      }
      const pool = Object.keys(counts).filter((c) => counts[c] > 0);
      if (!pool.length) {
        this._showToast("Żaden kraj nie ma dań przy tych filtrach.");
        return;
      }
      const recent = readPref<string[]>("rolled", []);
      let candidates = pool.filter((c) => !recent.includes(c) && !f.countries.includes(c));
      if (!candidates.length) candidates = pool.length > 1 ? pool.filter((c) => c !== recent[0]) : pool;
      const code = candidates[Math.floor(Math.random() * candidates.length)];
      writePref("rolled", [code, ...recent.filter((c) => c !== code)].slice(0, ROLL_MEMORY));

      this._dRolled = code;
      this._patchFilters({ countries: [code], sources });
      this._dFocus = { code, seq: (this._dFocus?.seq ?? 0) + 1 };
    } catch (err) {
      this._showToast(`Nie udało się wylosować: ${errorMessage(err)}`);
    } finally {
      this._dRolling = false;
    }
  }

  /** One random dish under the current filters, opened straight away. */
  private async _rollDish(): Promise<void> {
    try {
      const res = (await this._call("catalog_search", {
        ...this._searchParams(),
        sort: "random",
        seed: Math.floor(Math.random() * 2 ** 31),
        offset: 0,
        limit: 1,
      })) as CatalogSearchResult | undefined;
      const item = res?.items[0];
      if (item) this._openDish(item);
      else this._showToast("Nic nie pasuje do filtrów.");
    } catch (err) {
      this._showToast(`Nie udało się wylosować: ${errorMessage(err)}`);
    }
  }

  private _toggleMap(): void {
    this._dMapOpen = !this._dMapOpen;
    writePref("mapOpen", this._dMapOpen);
  }

  private _renderMapSection(): TemplateResult {
    const counts = this._dFacets?.country ?? {};
    return html`
      <div class="map-bar">
        <button class="map-toggle" aria-expanded=${this._dMapOpen} @click=${() => this._toggleMap()}>
          ${icon(ICON_GLOBE, 18, 2)}
          <span>Mapa kuchni</span>
          ${icon(this._dMapOpen ? ICON_UP : ICON_DOWN, 16, 2.4)}
        </button>
        <label class="full-only" title="Losuj tylko kraje, które mają pełne przepisy">
          <input
            type="checkbox"
            .checked=${this._dFullOnly}
            @change=${(e: Event) => {
              this._dFullOnly = (e.target as HTMLInputElement).checked;
              writePref("fullOnly", this._dFullOnly);
            }}
          />
          tylko pełne przepisy
        </label>
        <button class="btn primary roll-btn" ?disabled=${this._dRolling} @click=${() => this._rollCountry()}>
          🎲 Losuj kraj
        </button>
      </div>
      ${this._dMapOpen
        ? html`<meal-planner-world-map
              .counts=${counts}
              .selected=${this._dFilters.countries}
              .zoomTarget=${this._dFocus}
              @country-click=${(e: CustomEvent<CountryClickDetail>) =>
                this._pickCountry(e.detail.code, e.detail.add)}
            ></meal-planner-world-map>
            <div class="sub map-hint">
              ${TOUCH
                ? "Im ciemniejszy kraj, tym więcej dań. Dotknij kraj, aby je pokazać; dwa palce przybliżają."
                : "Im ciemniejszy kraj, tym więcej dań. Kliknij kraj, aby je pokazać; Shift + klik dodaje kolejny. Ctrl + kółko przybliża."}
            </div>`
        : nothing}
      ${this._renderCountryStrip(counts)}
      ${this._renderRollBanner()}
    `;
  }

  /** The map as a list: the busiest countries as chips (also the keyboard way in). */
  private _renderCountryStrip(counts: Record<string, number>): TemplateResult | typeof nothing {
    const selected = this._dFilters.countries;
    const ranked = Object.entries(counts)
      .filter(([code, n]) => n > 0 && !selected.includes(code))
      .sort((a, b) => b[1] - a[1] || countryName(a[0]).localeCompare(countryName(b[0]), "pl"));
    if (!ranked.length && !selected.length) return nothing;
    const shown = this._dAllCountries ? ranked : ranked.slice(0, STRIP_COUNTRIES);
    return html`<div class=${classMap({ "chips country-strip": true, wrap: this._dAllCountries })}>
      ${selected.map((code) =>
        this._facetChip(countryLabel(code), counts[code] ?? 0, true, () => this._pickCountry(code, true)),
      )}
      ${shown.map(([code, n]) =>
        this._facetChip(countryLabel(code), n, false, () => this._pickCountry(code)),
      )}
      ${ranked.length > STRIP_COUNTRIES
        ? html`<button class="link-btn strip-more" @click=${() => (this._dAllCountries = !this._dAllCountries)}>
            ${this._dAllCountries ? "mniej" : `wszystkie kraje (${ranked.length + selected.length})`}
          </button>`
        : nothing}
    </div>`;
  }

  private _renderRollBanner(): TemplateResult | typeof nothing {
    const code = this._dRolled;
    const f = this._dFilters;
    if (!code || f.countries.length !== 1 || f.countries[0] !== code) return nothing;
    const n = this._dTotal;
    return html`<div class="roll-banner" role="status">
      <span class="roll-flag" aria-hidden="true">${countryFlag(code)}</span>
      <div class="roll-text">
        <div class="roll-title">Wylosowano: ${countryName(code)}</div>
        <div class="sub">
          ${this._dLoading ? "Szukam dań…" : `${n} ${plural(n, "danie", "dania", "dań")} do odkrycia`}
        </div>
      </div>
      <button class="btn secondary roll-dish" ?disabled=${!n} @click=${() => this._rollDish()}>
        Losuj danie
      </button>
      <button class="link-btn" ?disabled=${this._dRolling} @click=${() => this._rollCountry()}>
        Jeszcze raz
      </button>
    </div>`;
  }

  private _clearFilters(): void {
    const { sort, seed } = this._dFilters;
    this._dFilters = { ...blankFilters(), sort, seed };
    this._dIncludeDraft = "";
    this._dExcludeDraft = "";
    this._queueDiscover(0);
  }

  private _queueDiscover(delay = 250): void {
    clearTimeout(this._dTimer);
    this._dTimer = window.setTimeout(() => void this._searchDiscover(), delay);
  }

  /** The first download of a source is running (nothing on disk yet). */
  private _catalogBusy(status: CatalogStatus): boolean {
    return Object.values(status.sources).some((s) => s.refreshing && s.count === 0);
  }

  /**
   * Follow the catalog's status while the panel is open: background title
   * translation lands in batches, and each batch should show up in the listing.
   */
  private _watchCatalog(): void {
    if (!this.hass || this._catalogUnsub) return;
    this._catalogUnsub = subscribeCatalog<CatalogStatus>(this.hass, (status) => {
      this._dStatus = status;
      const translated = status.i18n?.translated ?? 0;
      if (this._dTranslated >= 0 && translated !== this._dTranslated && this._tab === "discover") {
        this._dTranslated = translated;
        this._queueDiscover(800);
      }
    });
    this._catalogUnsub.catch(() => (this._catalogUnsub = undefined));
  }

  /** The current filters as `catalog_suggest` takes them (no query, order or page). */
  private _suggestFilters(): Record<string, unknown> {
    const f = this._dFilters;
    return {
      countries: f.countries,
      tags: f.tags,
      sources: f.sources,
      include: f.include,
      exclude: f.exclude,
      ...(f.maxMinutes ? { max_minutes: f.maxMinutes } : {}),
    };
  }

  private async _ask(): Promise<void> {
    const text = this._askText.trim();
    if (!text || this._asking) return;
    this._asking = true;
    try {
      this._askResult = (await this._call("catalog_suggest", {
        text,
        include_ideas: this._askIdeas,
        ...this._suggestFilters(),
      })) as SuggestResult;
    } catch (err) {
      this._showToast(`Nie udało się: ${errorMessage(err)}`);
    } finally {
      this._asking = false;
    }
  }

  private _renderAskBox(): TemplateResult {
    const hasAi = !!this._dStatus?.ai_entity;
    const filters = this._dActiveCount;
    return html`<div class="ask">
      <label class="ask-label" for="ask-input">✨ Na co masz ochotę?</label>
      <div class="ask-row">
        <input
          id="ask-input"
          class="input"
          maxlength="300"
          placeholder="np. coś rozgrzewającego z ciecierzycą, bez mięsa, na szybko"
          .value=${this._askText}
          @input=${(e: Event) => (this._askText = (e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._ask()}
        />
        <button
          class="btn primary"
          ?disabled=${!this._askText.trim() || this._asking}
          @click=${() => this._ask()}
        >
          ${this._asking ? "Szukam…" : "Zaproponuj"}
        </button>
      </div>
      <div class="ask-foot">
        <label class="full-only">
          <input
            type="checkbox"
            .checked=${this._askIdeas}
            @change=${(e: Event) => (this._askIdeas = (e.target as HTMLInputElement).checked)}
          />
          także pomysły bez przepisu
        </label>
        <span class="sub">
          ${hasAi ? "Propozycje od AI" : "Bez AI: dopasowanie po słowach"}${filters
            ? ` · uwzględniam filtry (${filters})`
            : ""}
        </span>
      </div>
      ${this._askResult ? this._renderSuggestions(this._askResult) : nothing}
    </div>`;
  }

  private _renderSuggestions(res: SuggestResult): TemplateResult {
    return html`<div class="suggestions" aria-live="polite">
      <div class="suggest-head">
        <span class="field-label">${res.used_ai ? "Propozycje AI" : "Pasujące dania"}</span>
        <button class="icon-btn" aria-label="Zamknij propozycje" @click=${() => (this._askResult = null)}>
          ${icon(ICON_CLOSE, 14, 2.4)}
        </button>
      </div>
      ${res.notice ? html`<div class="notice">${res.notice}</div>` : nothing}
      ${res.items.length
        ? res.items.map(
            (item) => html`<div
              class="suggest-row"
              role="button"
              tabindex="0"
              @click=${() => this._openDish(item)}
              @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._openDish(item)}
            >
              <span class="pick-thumb">${this._catalogThumb(item)}</span>
              <div class="pick-main">
                <div class="pick-title">${item.title}</div>
                <div class="sub">
                  ${[this._countriesLabel(item.countries), SOURCE_BADGE[item.source], this._minutesLabel(item)]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
                <div class="suggest-reason">${item.reason}</div>
              </div>
              ${item.has_recipe
                ? html`<button
                    class="dish-plan inline"
                    aria-label=${`Dodaj „${item.title}” do planu`}
                    @click=${(e: Event) => {
                      e.stopPropagation();
                      this._placeDish(item);
                    }}
                  >
                    ${icon(ICON_PLUS, 15, 2.8)} Do planu
                  </button>`
                : nothing}
            </div>`,
          )
        : html`<div class="empty small">Nic nie pasuje. Opisz to inaczej albo zdejmij filtry.</div>`}
    </div>`;
  }

  /** "45 min", "~45 min" for an AI estimate, "" when unknown. */
  private _minutesLabel(item: CatalogItem): string {
    return item.minutes ? `${item.minutes_est ? "~" : ""}${item.minutes} min` : "";
  }

  /** The AI writes a recipe for an idea; it opens in the editor for review. */
  private async _writeIdeaRecipe(item: CatalogItem): Promise<void> {
    if (this._writingRef) return;
    this._writingRef = item.ref;
    try {
      const res = (await this._call("catalog_idea_recipe", { ref: item.ref })) as ImportResult;
      this._draft = blankDraft();
      this._resetImport();
      await this._applyImport(res);
      this._sheet = { kind: "add" };
    } catch (err) {
      this._showToast(`AI nie napisało przepisu: ${errorMessage(err)}`);
    } finally {
      this._writingRef = "";
    }
  }

  /** `catalog_search` params for the current query and filters. */
  private _searchParams(f: DiscoverFilters = this._dFilters): Record<string, unknown> {
    const query = this._dQuery.trim();
    return {
      query,
      countries: f.countries,
      tags: f.tags,
      sources: f.sources,
      include: f.include,
      exclude: f.exclude,
      ...(f.maxMinutes ? { max_minutes: f.maxMinutes } : {}),
      // "Domyślnie" browses in a daily shuffle and ranks by match once there's a query.
      sort: f.sort === "default" && !query ? "random" : f.sort,
      seed: f.seed,
    };
  }

  /** `append` = the next page; otherwise a fresh listing from the top. */
  private async _searchDiscover(append = false): Promise<void> {
    if (!this.hass) return;
    clearTimeout(this._dTimer);
    const seq = ++this._dSeq;
    this._dLoading = true;
    this._dRecipeCount = this._state.recipes.length;
    try {
      const res = (await this._call("catalog_search", {
        ...this._searchParams(),
        offset: append ? this._dItems.length : 0,
        limit: DISCOVER_PAGE,
      })) as CatalogSearchResult | undefined;
      if (!res || seq !== this._dSeq) return;
      this._dItems = append ? [...this._dItems, ...res.items] : res.items;
      this._dTotal = res.total;
      this._dFacets = res.facets;
      this._dStatus = res.status;
      this._dTranslated = res.status.i18n?.translated ?? 0;
      this._dError = "";
      if (this._catalogBusy(res.status) && this._tab === "discover") {
        // First download: look again shortly, so the catalog appears by itself.
        this._dTimer = window.setTimeout(() => void this._searchDiscover(), 5000);
      }
    } catch (err) {
      if (seq === this._dSeq) this._dError = errorMessage(err);
    } finally {
      if (seq === this._dSeq) this._dLoading = false;
    }
  }

  private async _retryCatalog(): Promise<void> {
    try {
      await this._call("catalog_refresh", { force: true });
    } catch (err) {
      this._showToast(`Nie udało się: ${errorMessage(err)}`);
    }
    this._queueDiscover(1000);
  }

  private _renderDiscover(): TemplateResult {
    const active = this._dActiveCount;
    return html`
      ${this._renderAskBox()}
      <div class="discover-bar">
        <div class="search">
          ${SEARCH_ICON}
          <input
            placeholder="Szukaj dań, składników, kuchni…"
            aria-label="Szukaj w katalogu dań"
            .value=${this._dQuery}
            @input=${(e: Event) => {
              this._dQuery = (e.target as HTMLInputElement).value;
              this._queueDiscover();
            }}
          />
          ${this._dQuery
            ? html`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${() => {
                  this._dQuery = "";
                  this._queueDiscover(0);
                }}
              >
                ${icon(ICON_CLOSE, 14, 2.4)}
              </button>`
            : nothing}
        </div>
        <button
          class=${classMap({ "filter-toggle": true, active: this._dFiltersOpen })}
          aria-expanded=${this._dFiltersOpen}
          @click=${() => (this._dFiltersOpen = !this._dFiltersOpen)}
        >
          ${icon(ICON_FILTER, 18, 2.4)}
          <span>Filtry</span>
          ${active ? html`<span class="count-badge">${active}</span>` : nothing}
        </button>
      </div>
      ${this._renderMapSection()}
      ${this._dFiltersOpen ? this._renderDiscoverFilters() : this._renderActiveFilters()}
      ${this._renderDiscoverResults()}
    `;
  }

  /** A filter chip with a facet count; empty facets can't be picked (but can be unpicked). */
  private _facetChip(
    label: TemplateResult | string,
    count: number | undefined,
    selected: boolean,
    onToggle: () => void,
  ): TemplateResult {
    return html`<button
      class=${classMap({ chip: true, active: selected, "facet-chip": true })}
      aria-pressed=${selected}
      ?disabled=${!selected && !count}
      @click=${onToggle}
    >
      ${label}${count !== undefined ? html`<span class="chip-count">${count}</span>` : nothing}
    </button>`;
  }

  /** A selected value as a chip that removes itself. */
  private _removableChip(label: TemplateResult | string, onRemove: () => void): TemplateResult {
    return html`<button class="chip active removable" @click=${onRemove}>
      ${label} ${icon(ICON_CLOSE, 12, 2.8)}
      <span class="visually-hidden">— usuń filtr</span>
    </button>`;
  }

  private _renderDiscoverFilters(): TemplateResult {
    const f = this._dFilters;
    const facets = this._dFacets;
    const toggle = <T,>(list: T[], value: T): T[] =>
      list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

    // Tags: most common first; a picked tag always stays visible.
    const tagCounts = Object.entries(facets?.tag ?? {});
    const shownTags = this._dAllTags
      ? tagCounts
      : tagCounts.filter(([tag], i) => i < DISCOVER_TAGS_FOLDED || f.tags.includes(tag));
    const missingPicked = f.tags.filter((t) => !tagCounts.some(([tag]) => tag === t));

    return html`<div class="filters">
      <div class="filter-row">
        <span class="filter-label">Źródło</span>
        <div class="chips wrap">
          ${SOURCE_FILTERS.map(({ key, label }) =>
            this._facetChip(label, facets?.source[key] ?? 0, f.sources.includes(key), () =>
              this._patchFilters({ sources: toggle(f.sources, key) }),
            ),
          )}
        </div>
      </div>
      <div class="sub filter-hint">
        Przepisy: pełne przepisy z TheMealDB, po angielsku. Pomysły: dania z Wikidaty — nazwa,
        zdjęcie i opis, bez przepisu.
      </div>

      <div class="filter-row">
        <span class="filter-label">Kraj</span>
        <div class="chips wrap">
          ${f.countries.map((code) =>
            this._removableChip(countryLabel(code), () =>
              this._patchFilters({ countries: f.countries.filter((c) => c !== code) }),
            ),
          )}
          ${this._countryFilterSelect()}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Rodzaj</span>
        <div class="chips wrap">
          ${missingPicked.map((tag) =>
            this._facetChip(capFirst(tag), 0, true, () =>
              this._patchFilters({ tags: toggle(f.tags, tag) }),
            ),
          )}
          ${shownTags.map(([tag, count]) =>
            this._facetChip(capFirst(tag), count, f.tags.includes(tag), () =>
              this._patchFilters({ tags: toggle(f.tags, tag) }),
            ),
          )}
          ${tagCounts.length > DISCOVER_TAGS_FOLDED
            ? html`<button class="link-btn" @click=${() => (this._dAllTags = !this._dAllTags)}>
                ${this._dAllTags ? "mniej" : `więcej (${tagCounts.length - DISCOVER_TAGS_FOLDED})`}
              </button>`
            : nothing}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Składniki</span>
        <div class="ing-filters">
          ${this._termFilter("include", "Mam: np. chicken, ryż", "✓")}
          ${this._termFilter("exclude", "Bez: np. mushrooms", "✕")}
        </div>
      </div>
      <div class="sub filter-hint">
        Składniki w katalogu są po angielsku: chicken, rice, mushrooms. Kilka oddziel przecinkiem.
      </div>

      <div class="filter-row">
        <span class="filter-label">Czas</span>
        <select
          class="input filter-select"
          aria-label="Najdłuższy czas przygotowania"
          @change=${(e: Event) =>
            this._patchFilters({ maxMinutes: Number((e.target as HTMLSelectElement).value) })}
        >
          ${TIME_OPTIONS.map(
            (m) =>
              html`<option value=${m} ?selected=${f.maxMinutes === m}>
                ${m ? `do ${m} min` : "dowolny"}
              </option>`,
          )}
        </select>
        <span class="filter-label">Kolejność</span>
        <select
          class="input filter-select"
          aria-label="Kolejność wyników"
          @change=${(e: Event) =>
            this._patchFilters({ sort: (e.target as HTMLSelectElement).value as DiscoverSort })}
        >
          <option value="default" ?selected=${f.sort === "default"}>domyślna</option>
          <option value="title" ?selected=${f.sort === "title"}>A–Z</option>
          <option value="random" ?selected=${f.sort === "random"}>losowa</option>
        </select>
        <button
          class="icon-btn"
          title="Przetasuj"
          aria-label="Przetasuj wyniki"
          @click=${() =>
            this._patchFilters({ sort: "random", seed: Math.floor(Math.random() * 2 ** 31) })}
        >
          ${icon(ICON_SHUFFLE, 18, 2.2)}
        </button>
      </div>
      ${f.maxMinutes
        ? html`<div class="sub filter-hint">
            ${this._dStatus?.i18n?.translated
              ? "Czas dań z katalogu to szacunek AI (oznaczony ~); pomysły bez przepisu nie mają czasu."
              : "Katalog nie podaje czasu, więc ten filtr zostawia tylko Twoje przepisy."}
          </div>`
        : nothing}
      ${this._dActiveCount
        ? html`<button class="link-btn" @click=${() => this._clearFilters()}>Wyczyść filtry</button>`
        : nothing}
    </div>`;
  }

  /** Collapsed filters: just what's picked, each removable. */
  private _renderActiveFilters(): TemplateResult | typeof nothing {
    const f = this._dFilters;
    if (!this._dActiveCount) return nothing;
    const without = <K extends keyof DiscoverFilters>(key: K, value: unknown) => () =>
      this._patchFilters({
        [key]: (f[key] as unknown[]).filter((v) => v !== value),
      } as Partial<DiscoverFilters>);
    return html`<div class="chips active-filters">
      ${f.sources.map((s) =>
        this._removableChip(SOURCE_FILTERS.find((x) => x.key === s)?.label ?? s, without("sources", s)),
      )}
      ${f.countries.map((c) => this._removableChip(countryLabel(c), without("countries", c)))}
      ${f.tags.map((t) => this._removableChip(capFirst(t), without("tags", t)))}
      ${f.include.map((t) => this._removableChip(`✓ ${t}`, without("include", t)))}
      ${f.exclude.map((t) => this._removableChip(`✕ ${t}`, without("exclude", t)))}
      ${f.maxMinutes
        ? this._removableChip(`do ${f.maxMinutes} min`, () => this._patchFilters({ maxMinutes: 0 }))
        : nothing}
    </div>`;
  }

  /** Countries that have dishes under the other filters, by Polish name, with counts. */
  private _countryFilterSelect(): TemplateResult {
    const counts = this._dFacets?.country ?? {};
    const options = countryOptions().filter(
      (o) => counts[o.code] && !this._dFilters.countries.includes(o.code),
    );
    return html`<select
      class="input filter-select country-filter"
      aria-label="Dodaj kraj do filtra"
      ?disabled=${!options.length}
      @change=${(e: Event) => {
        const select = e.target as HTMLSelectElement;
        const code = select.value;
        select.value = "";
        if (code) this._patchFilters({ countries: [...this._dFilters.countries, code] });
      }}
    >
      <option value="" selected>+ kraj${options.length ? ` (${options.length})` : ""}</option>
      ${options.map(
        (o) => html`<option value=${o.code}>${countryFlag(o.code)} ${o.name} (${counts[o.code]})</option>`,
      )}
    </select>`;
  }

  /** An ingredient term input ("mam" / "bez"); Enter or leaving the field adds the terms. */
  private _termFilter(key: "include" | "exclude", placeholder: string, mark: string): TemplateResult {
    const terms = this._dFilters[key];
    const draftKey = key === "include" ? "_dIncludeDraft" : "_dExcludeDraft";
    const commit = (input: HTMLInputElement) => {
      const added = input.value
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t && !terms.includes(t));
      this[draftKey] = "";
      input.value = "";
      if (added.length) this._patchFilters({ [key]: [...terms, ...added] });
    };
    return html`<div class="term-filter">
      <input
        class="input"
        placeholder=${placeholder}
        aria-label=${key === "include" ? "Składniki, które masz" : "Składniki, których nie chcesz"}
        .value=${this[draftKey]}
        @input=${(e: Event) => (this[draftKey] = (e.target as HTMLInputElement).value)}
        @change=${(e: Event) => commit(e.target as HTMLInputElement)}
      />
      ${terms.map((t) =>
        this._removableChip(`${mark} ${t}`, () =>
          this._patchFilters({ [key]: terms.filter((x) => x !== t) }),
        ),
      )}
    </div>`;
  }

  private _renderDiscoverResults(): TemplateResult {
    const status = this._dStatus;
    const sources = status ? Object.values(status.sources) : [];
    const downloading = !!status && this._catalogBusy(status);
    const failed =
      !!status && !downloading && sources.every((s) => !s.count) && sources.some((s) => s.error);
    const items = this._dItems;
    const total = this._dTotal;
    const copied = new Set(this._state.recipes.map((r) => r.origin?.ref).filter(Boolean));

    let notice: TemplateResult | typeof nothing = nothing;
    if (this._dError) {
      notice = html`<div class="notice error">
        Wyszukiwanie nie powiodło się: ${this._dError}
        <button class="link-btn" @click=${() => this._queueDiscover(0)}>Spróbuj ponownie</button>
      </div>`;
    } else if (downloading) {
      notice = html`<div class="notice">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty. Lista uzupełni się sama.
      </div>`;
    } else if (failed) {
      const error = sources.find((s) => s.error)?.error ?? "";
      notice = html`<div class="notice error">
        Nie udało się pobrać katalogu: ${error}. Widać tylko Twoje przepisy.
        <button class="link-btn" @click=${() => this._retryCatalog()}>Spróbuj ponownie</button>
      </div>`;
    }

    if (!items.length) {
      return html`${notice}
        <div class="empty">
          ${this._dLoading || this._dFacets === null
            ? "Szukam…"
            : html`Nic nie pasuje.
                ${this._dActiveCount
                  ? html`<br /><button class="link-btn" @click=${() => this._clearFilters()}>
                        Wyczyść filtry
                      </button>`
                  : nothing}`}
        </div>`;
    }

    return html`
      ${notice}
      <div class="results-head">
        <span class="sub">${total} ${plural(total, "danie", "dania", "dań")}</span>
        ${this._dLoading
          ? html`<span class="sub">Szukam…</span>`
          : this._renderTranslationState()}
      </div>
      <div class="dish-grid">${items.map((item) => this._renderDishCard(item, copied.has(item.ref)))}</div>
      ${items.length < total
        ? html`<button
            class="btn secondary block"
            ?disabled=${this._dLoading}
            @click=${() => this._searchDiscover(true)}
          >
            Pokaż więcej (${items.length} z ${total})
          </button>`
        : nothing}
    `;
  }

  private _renderTranslationState(): TemplateResult | typeof nothing {
    const i18n = this._dStatus?.i18n;
    if (!i18n) return nothing;
    if (i18n.running) {
      return html`<span class="sub">Tłumaczę tytuły na polski (AI): ${i18n.translated}/${i18n.total}</span>`;
    }
    if (i18n.error) return html`<span class="sub" title=${i18n.error}>${i18n.error}</span>`;
    return nothing;
  }

  /** "🇮🇹 Włochy", or the first two of several countries and how many more. */
  private _countriesLabel(codes: string[]): string {
    if (!codes.length) return "";
    const shown = codes.slice(0, 2).map((c) => countryLabel(c)).join(", ");
    return codes.length > 2 ? `${shown} +${codes.length - 2}` : shown;
  }

  /** A catalog thumbnail straight from its CDN, or a signed own photo, or stripes. */
  private _catalogThumb(item: CatalogItem): TemplateResult {
    return item.thumb
      ? html`<img class="photo" src=${item.thumb} alt="" loading="lazy" referrerpolicy="no-referrer" />`
      : this._photo(item.photo || undefined, item.ref, "");
  }

  private _renderDishCard(item: CatalogItem, copied: boolean): TemplateResult {
    const meta = [this._countriesLabel(item.countries), this._minutesLabel(item)]
      .filter(Boolean)
      .join(" · ");
    return html`
      <div
        class="dish-card"
        role="button"
        tabindex="0"
        aria-label=${item.title}
        @click=${() => this._openDish(item)}
        @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._openDish(item)}
      >
        <div class="dish-photo">
          ${this._catalogThumb(item)}
          <span class=${classMap({ badge: true, [item.source]: true, copied })}>
            ${copied ? "✓ w Twoich" : SOURCE_BADGE[item.source]}
          </span>
        </div>
        <div class="dish-body">
          <div class="dish-title">${item.title}</div>
          ${item.title_en ? html`<div class="sub dish-en">${item.title_en}</div>` : nothing}
          ${meta ? html`<div class="sub dish-meta">${meta}</div>` : nothing}
          ${item.tags.length
            ? html`<div class="tags">${item.tags.slice(0, 2).map((t) => this._tagPill(t))}</div>`
            : nothing}
        </div>
        ${item.has_recipe
          ? html`<button
              class="dish-plan"
              aria-label=${`Dodaj „${item.title}” do planu`}
              @click=${(e: Event) => {
                e.stopPropagation();
                this._placeDish(item);
              }}
            >
              ${icon(ICON_PLUS, 15, 2.8)} Do planu
            </button>`
          : nothing}
      </div>
    `;
  }

  /** The own recipe a catalog dish was copied into, if any. */
  private _copyOf(ref: string): Recipe | undefined {
    return this._state.recipes.find((r) => r.origin?.ref === ref);
  }

  private _openDish(item: CatalogItem): void {
    if (item.source === "mine") {
      const recipe = item.recipe_id ? recipeById(this._state, item.recipe_id) : undefined;
      if (recipe) this._openDetail(recipe);
      return;
    }
    this._sheet = { kind: "dish", item };
    this._dishError = "";
    if (this._dish?.ref !== item.ref) {
      this._dish = null;
      void this._loadDish(item.ref);
    }
  }

  private async _loadDish(ref: string): Promise<void> {
    try {
      const record = (await this._call("catalog_get", { ref })) as CatalogRecord;
      if (this._sheet?.kind === "dish" && this._sheet.item.ref === ref) this._dish = record;
    } catch (err) {
      if (this._sheet?.kind === "dish" && this._sheet.item.ref === ref) {
        this._dishError = errorMessage(err);
      }
    }
  }

  /** "Do planu": own recipes and earlier copies go straight to the slot grid. */
  private _placeDish(item: CatalogItem): void {
    const recipe =
      item.source === "mine" && item.recipe_id
        ? recipeById(this._state, item.recipe_id)
        : this._copyOf(item.ref);
    if (recipe) {
      this._detailServings = recipe.servings;
      this._sheet = { kind: "place", recipeId: recipe.id };
    } else {
      this._sheet = { kind: "placeCatalog", item };
    }
  }

  /** "Zapisz w moich": copy the dish, then show the copy. */
  private async _saveDish(item: CatalogItem): Promise<void> {
    if (this._adoptingRef) return;
    this._adoptingRef = item.ref;
    try {
      const res = (await this._call("catalog_adopt", { ref: item.ref })) as AdoptResult;
      const done = res.created
        ? `Zapisano „${item.title}” w Twoich przepisach`
        : `„${item.title}” już jest w Twoich przepisach`;
      this._showToast(res.warnings.length ? `${done}. ${res.warnings[0]}` : done);
      // The state push for the new recipe arrives before this reply.
      const recipe = recipeById(this._state, res.recipe_id);
      if (recipe) this._openDetail(recipe);
    } catch (err) {
      this._showToast(`Nie udało się zapisać: ${errorMessage(err)}`);
    } finally {
      this._adoptingRef = "";
    }
  }

  /** An idea has no recipe: open the editor with its name and country filled in. */
  private _newRecipeFromIdea(item: CatalogItem): void {
    this._discardDraftPhotos();
    this._draft = { ...blankDraft(), title: item.title, country: item.countries[0] ?? "" };
    this._resetImport();
    this._sheet = { kind: "add" };
  }

  private _renderDishSheet(item: CatalogItem): TemplateResult {
    const d = this._dish?.ref === item.ref ? this._dish : null;
    const full = d?.image
      ? item.source === "wikidata"
        ? `${d.image}?width=900`
        : d.image
      : item.thumb;
    let body: TemplateResult;
    if (this._dishError) body = html`<div class="empty">Nie udało się wczytać: ${this._dishError}</div>`;
    else if (!d) body = html`<div class="empty">Wczytuję…</div>`;
    else body = d.has_recipe ? this._renderDishRecipe(item, d) : this._renderDishIdea(item, d);

    return html`
      <div class="sheet tall" role="dialog" aria-label=${item.title}>
        <div class="gallery">
          ${full
            ? html`<img class="photo" src=${full} alt=${item.title} referrerpolicy="no-referrer" />`
            : this._photo(undefined, item.ref, item.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${icon(ICON_CLOSE, 18, 2.6)}
          </button>
        </div>
        <div class="sheet-body">
          <div class="detail-title">${item.title}</div>
          ${item.title_en ? html`<div class="sub">${item.title_en}</div>` : nothing}
          <div class="dish-origin">
            ${item.countries.map((c) => html`<span class="origin-chip">${countryLabel(c)}</span>`)}
            <span class=${classMap({ badge: true, inline: true, [item.source]: true })}>
              ${SOURCE_BADGE[item.source]}
            </span>
          </div>
          ${item.tags.length
            ? html`<div class="tags">${item.tags.map((t) => this._tagPill(t))}</div>`
            : nothing}
          ${body}
        </div>
      </div>
    `;
  }

  private _renderDishRecipe(item: CatalogItem, d: CatalogRecord): TemplateResult {
    const copy = this._copyOf(item.ref);
    const busy = this._adoptingRef === item.ref;
    const id = item.ref.split(":")[1];
    const links: [string, string][] = [[`TheMealDB`, `https://www.themealdb.com/meal/${id}`]];
    if (d.youtube) links.push(["Film (YouTube)", d.youtube]);
    if (d.source_url) links.push(["Strona autora", d.source_url]);

    return html`
      <div class="notice">
        ${copy
          ? html`Ten przepis jest już w Twoich przepisach.`
          : html`Przepis z TheMealDB, po angielsku. Po zapisaniu możesz go edytować jak własny.`}
      </div>

      ${d.lines?.length
        ? html`
            <div class="field-label">Składniki</div>
            ${d.lines.map(
              (line) => html`<div class="ing-row">
                <span class="ing-name">${line.name}</span>
                <span class="ing-qty">${line.measure}</span>
              </div>`,
            )}
          `
        : nothing}
      ${d.steps?.length
        ? html`
            <div class="field-label">Kroki</div>
            ${d.steps.map(
              (text, i) => html`<div class="step-row">
                <span class="step-num">${i + 1}</span>
                <span class="step-text">${text}</span>
              </div>`,
            )}
          `
        : nothing}

      <div class="dish-links">
        ${links.map(
          ([label, url]) =>
            html`<a class="link-btn" href=${url} target="_blank" rel="noopener noreferrer">${label} ↗</a>`,
        )}
      </div>

      <div class="sheet-actions">
        ${copy
          ? html`<button class="btn secondary" @click=${() => this._openDetail(copy)}>
              Otwórz w moich
            </button>`
          : html`<button class="btn secondary" ?disabled=${busy} @click=${() => this._saveDish(item)}>
              ${busy ? "Zapisuję…" : "Zapisz w moich"}
            </button>`}
        <button class="btn primary" ?disabled=${busy} @click=${() => this._placeDish(item)}>
          Dodaj do planu
        </button>
      </div>
    `;
  }

  private _renderDishIdea(item: CatalogItem, d: CatalogRecord): TemplateResult {
    const search = `https://www.google.com/search?q=${encodeURIComponent(`${item.title} przepis`)}`;
    return html`
      ${d.description ? html`<p class="dish-desc">${d.description}</p>` : nothing}
      <div class="notice">
        To pomysł na danie, bez przepisu. Znajdź przepis w sieci i wklej jego link w „Dodaj przepis” —
        składniki i kroki wczytają się same.${this._dStatus?.ai_entity
          ? " Albo poproś AI o przepis: otworzy się w edytorze do sprawdzenia."
          : ""}
      </div>
      <div class="dish-links">
        ${d.wiki_url
          ? html`<a class="link-btn" href=${d.wiki_url} target="_blank" rel="noopener noreferrer"
              >Wikipedia ↗</a
            >`
          : nothing}
        <a class="link-btn" href=${search} target="_blank" rel="noopener noreferrer"
          >Szukaj przepisu w sieci ↗</a
        >
      </div>
      <div class="sheet-actions">
        <button
          class=${this._dStatus?.ai_entity ? "btn secondary" : "btn primary"}
          @click=${() => this._newRecipeFromIdea(item)}
        >
          Dodaj przepis
        </button>
        ${this._dStatus?.ai_entity
          ? html`<button
              class="btn primary"
              ?disabled=${!!this._writingRef}
              @click=${() => this._writeIdeaRecipe(item)}
            >
              ${this._writingRef === item.ref ? "AI pisze przepis…" : "✨ Napisz przepis (AI)"}
            </button>`
          : nothing}
      </div>
    `;
  }

  // ---- planner tab ------------------------------------------------------

  private _renderPlanner(): TemplateResult {
    return html`
      <div class="section-title">Ten tydzień</div>
      <div class="section-sub">
        Kliknij pole, aby zaplanować posiłek. Gdy plan jest gotowy, przejdź do zakładki Zakupy.
      </div>
      <div class="planner">
        ${this._week.map(
          (date, index) => html`
            <div class="day-card">
              <div class="day-head">
                <span class="day-label">${relativeDayLabel(date, index)}</span>
                <span class="day-date">${shortDate(date)}</span>
              </div>
              <div class="day-slots">
                ${SLOTS.map((slot) => this._renderSlot(date, slot))}
              </div>
            </div>
          `,
        )}
      </div>
    `;
  }

  private _renderSlot(date: string, slot: string): TemplateResult {
    const entry = planFor(this._state, date, slot);
    const recipe = entry ? recipeById(this._state, entry.recipe_id) : undefined;
    return html`
      <div class="slot">
        <span class="slot-name">${SLOT_LABELS[slot] ?? slot}</span>
        ${entry
          ? html`<div
              class="slot-chip"
              role="button"
              tabindex="0"
              @click=${() => recipe && this._openDetail(recipe)}
            >
              <span
                class="slot-thumb"
                style=${styleMap({ background: colorFor(entry.recipe_id) })}
              ></span>
              <span class="slot-title">${recipe ? recipe.title : "(usunięty przepis)"}</span>
              <span class="slot-servings">${entry.servings}×</span>
              <button
                class="icon-btn"
                title="Usuń z planu"
                aria-label="Usuń z planu"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  void this._call("remove_plan", { entry_id: entry.id });
                  this._showToast(
                    `Usunięto ${recipe ? `„${recipe.title}”` : "posiłek"} (${(SLOT_LABELS[slot] ?? slot).toLowerCase()})`,
                  );
                }}
              >
                ${icon(ICON_MINUS, 15, 2.4)}
              </button>
            </div>`
          : html`<button
              class="slot-add"
              @click=${() => {
                this._pickerQuery = "";
                this._pickerTag = "";
                this._pickerCatalog = [];
                this._sheet = { kind: "pick", date, slot };
                void this._searchPickerCatalog();
              }}
            >
              + Dodaj posiłek
            </button>`}
      </div>
    `;
  }

  // ---- shopping tab -----------------------------------------------------

  private async _loadAggregate(): Promise<void> {
    if (!this.hass) return;
    try {
      const res = await this._call("aggregate", {
        start_date: this._week[0],
        end_date: this._week[6],
      });
      this._items = (res as { items: AggregateItem[] }).items;
    } catch {
      this._items = [];
    }
  }

  private _renderShopping(): TemplateResult {
    if (!this._items.length) {
      return html`<div class="section-title">Zakupy z planu</div>
        <div class="empty">
          Na ten tydzień nic jeszcze nie zaplanowano.<br />Dodaj posiłki w zakładce Plan, a powstanie lista.
        </div>`;
    }

    const checked = new Set(this._activeChecked);
    const categories = [...new Set(this._items.map((i) => i.category))];
    const mealCount = this._state.plan.filter(
      (e) => e.date >= this._week[0] && e.date <= this._week[6],
    ).length;

    return html`
      <div class="section-title">Zakupy z planu</div>
      <div class="section-sub">
        Składniki: ${this._items.length}, zaplanowane posiłki: ${mealCount}.
        Odhacz to, co już masz.
      </div>

      ${categories.map((category) => {
        const items = this._items.filter((i) => i.category === category);
        return html`
          <div class="group-head">
            <span class="dot" style=${styleMap({ background: colorFor(category) })}></span>
            <span class="group-name">${category || "Bez kategorii"}</span>
            <span class="group-count">${items.length}</span>
          </div>
          ${items.map((item) => this._renderShoppingRow(item, checked.has(item.key)))}
        `;
      })}
      <div class="export-spacer"></div>
    `;
  }

  private _renderShoppingRow(item: AggregateItem, isChecked: boolean): TemplateResult {
    return html`
      <div
        class="item-row"
        role="checkbox"
        aria-checked=${isChecked}
        tabindex="0"
        @click=${() => this._toggleChecked(item.key)}
        @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._toggleChecked(item.key)}
      >
        <span class=${classMap({ checkbox: true, checked: isChecked })}>
          ${isChecked ? icon(ICON_CHECK, 13, 2.6) : nothing}
        </span>
        <div class="item-main">
          <div class=${classMap({ "item-name": true, struck: isChecked })}>${item.name}</div>
          <div class="item-for">do: ${item.sources.join(", ")}</div>
        </div>
        <div class="item-qty">${aggregateQuantity(item)}</div>
      </div>
    `;
  }

  private _toggleChecked(key: string): void {
    this._checked = this._checked.includes(key)
      ? this._checked.filter((k) => k !== key)
      : [...this._checked, key];
  }

  private _renderExportBar(): TemplateResult {
    const exclude = this._activeChecked;
    const remaining = this._items.length - exclude.length;
    return html`
      <div class="export-bar">
        <div class="export-text">
          <div class="export-count">
            Eksportuj pozycje: ${remaining}
          </div>
          <div class="sub">do Zakupów · „${EXPORT_LIST}”</div>
        </div>
        <button
          class="btn primary"
          ?disabled=${!remaining || this._exporting}
          @click=${this._export}
        >
          ${this._exporting ? "Eksportowanie…" : "Eksportuj"}
        </button>
      </div>
    `;
  }

  private _export = async (): Promise<void> => {
    if (!this.hass || this._exporting) return;
    const exclude = this._activeChecked;
    this._exporting = true;
    try {
      const res = await this.hass.callWS<{ response?: { item_count?: number } }>({
        type: "call_service",
        domain: "meal_planner",
        service: "export_to_shopping",
        service_data: {
          start_date: this._week[0],
          end_date: this._week[6],
          list: EXPORT_LIST,
          exclude,
        },
        return_response: true,
      });
      const n = res?.response?.item_count ?? 0;
      this._showToast(`Wyeksportowano pozycje: ${n} → „${EXPORT_LIST}”`);
      // Everything we just sent is now "handled" — show it ticked off.
      this._checked = this._items.map((i) => i.key);
    } catch (err) {
      this._showToast(`Eksport nie powiódł się: ${errorMessage(err)}`);
    } finally {
      this._exporting = false;
    }
  };

  // ---- sheets -----------------------------------------------------------

  private _renderSheet(): TemplateResult | typeof nothing {
    switch (this._sheet?.kind) {
      case "detail":
        return this._renderDetailSheet();
      case "pick":
        return this._renderPickerSheet(this._sheet.date, this._sheet.slot);
      case "place":
        return this._renderPlaceSheet();
      case "placeCatalog":
        return this._renderPlaceCatalogSheet(this._sheet.item);
      case "dish":
        return this._renderDishSheet(this._sheet.item);
      case "add":
        return this._renderAddSheet();
      case "cook":
        return this._renderCookMode();
      case "settings":
        return this._renderSettingsSheet();
      default:
        return nothing;
    }
  }

  private _grabber(): TemplateResult {
    return html`<div class="grabber"></div>`;
  }

  // ---- tag settings -----------------------------------------------------

  private _openSettings(): void {
    this._newTag = "";
    this._editingTag = null;
    this._sheet = { kind: "settings" };
  }

  /** Run a tag mutation, surfacing the backend's refusal as a toast. */
  private async _tagOp(op: Promise<unknown>, ok?: string): Promise<boolean> {
    try {
      await op;
      if (ok) this._showToast(ok);
      return true;
    } catch (err) {
      // The backend is the authority on "in use" and "already exists"; it sends
      // the reason back as the WS error message.
      this._showToast(errorMessage(err) || "Nie udało się");
      return false;
    }
  }

  private _renderSettingsSheet(): TemplateResult {
    const tags = this._state.tags;
    return html`
      <div class="sheet" role="dialog" aria-label="Zarządzaj tagami">
        ${this._grabber()}
        <div class="sheet-head">
          <div class="sheet-head-text">
            <div class="sheet-title">Tagi</div>
            <div class="sub">
              Nowa nazwa tagu trafia do wszystkich przepisów. Tagu w użyciu nie można usunąć.
            </div>
          </div>
          <button class="icon-btn" aria-label="Zamknij" @click=${this._closeSheet}>
            ${icon(ICON_CLOSE, 20, 2.4)}
          </button>
        </div>

        <div class="new-tag">
          <input
            class="input"
            placeholder="Nowy tag…"
            aria-label="Nazwa nowego tagu"
            .value=${this._newTag}
            @input=${(e: Event) => (this._newTag = (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._addTag()}
          />
          <button class="btn primary" ?disabled=${!this._newTag.trim()} @click=${this._addTag}>
            Dodaj
          </button>
        </div>

        ${tags.length === 0
          ? html`<div class="empty">Nie ma jeszcze tagów.</div>`
          : html`<div class="tag-list">${tags.map((t) => this._renderTagRow(t))}</div>`}
      </div>
    `;
  }

  private _renderTagRow(tag: MealState["tags"][number]): TemplateResult {
    const color = tag.color || colorFor(tag.name);

    if (this._editingTag?.name === tag.name) {
      return html`
        <div class="tag-row editing">
          <input
            class="input"
            aria-label="Nazwa tagu"
            .value=${this._editingTag.draft}
            @input=${(e: Event) =>
              (this._editingTag = {
                name: tag.name,
                draft: (e.target as HTMLInputElement).value,
              })}
            @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._commitRename(tag.name)}
          />
          <div class="swatches">
            ${PALETTE.map(
              (c) => html`<button
                class=${classMap({ swatch: true, on: color.toLowerCase() === c.toLowerCase() })}
                style=${styleMap({ background: c })}
                aria-label=${`Kolor ${c}`}
                @click=${() => this._setTagColor(tag.name, c)}
              ></button>`,
            )}
            <button
              class=${classMap({ swatch: true, auto: true, on: !tag.color })}
              title="Kolor automatyczny"
              aria-label="Kolor automatyczny"
              @click=${() => this._setTagColor(tag.name, "")}
            >
              A
            </button>
          </div>
          <div class="tag-row-actions">
            <button class="link-btn" @click=${() => this._commitRename(tag.name)}>Gotowe</button>
          </div>
        </div>
      `;
    }

    return html`
      <div class="tag-row">
        <span class="tag" style=${styleMap({ background: color, color: ON_ACCENT })}>
          ${tag.name}
        </span>
        <span class="sub tag-usage">
          ${tag.usage ? `${tag.usage} ${plural(tag.usage, "przepis", "przepisy", "przepisów")}` : "nieużywany"}
        </span>
        <button
          class="icon-btn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${tag.name}`}
          @click=${() => (this._editingTag = { name: tag.name, draft: tag.name })}
        >
          ${icon(ICON_PENCIL, 17, 2)}
        </button>
        <button
          class="icon-btn"
          title=${tag.usage ? "W użyciu — najpierw usuń go z przepisów" : "Usuń tag"}
          aria-label=${`Usuń ${tag.name}`}
          ?disabled=${!!tag.usage}
          @click=${() => this._deleteTag(tag.name)}
        >
          ${icon(ICON_TRASH, 17, 2)}
        </button>
      </div>
    `;
  }

  private _addTag = async (): Promise<void> => {
    const name = this._newTag.trim();
    if (!name) return;
    if (await this._tagOp(this._call("add_tag", { name }), `Added “${name}”`)) {
      this._newTag = "";
    }
  };

  private async _commitRename(original: string): Promise<void> {
    const draft = this._editingTag?.draft.trim() ?? "";
    if (!draft || draft === original) {
      this._editingTag = null;
      return;
    }
    if (await this._tagOp(this._call("update_tag", { name: original, new_name: draft }))) {
      this._editingTag = null;
    }
  }

  private async _setTagColor(name: string, color: string): Promise<void> {
    await this._tagOp(this._call("update_tag", { name, color }));
  }

  private async _deleteTag(name: string): Promise<void> {
    await this._tagOp(this._call("delete_tag", { name }), `Deleted “${name}”`);
  }

  // ---- recipe detail ----------------------------------------------------

  private _renderDetailSheet(): TemplateResult | typeof nothing {
    const r = this._detailRecipe;
    if (!r) return nothing;

    const servings = this._detailServings ?? r.servings;
    const scale = r.servings > 0 ? servings / r.servings : 1;
    const photos = r.photos;
    const index = Math.min(this._galleryIndex, Math.max(0, photos.length - 1));
    const tiles = nutritionTiles(r);

    return html`
      <div class="sheet tall" role="dialog" aria-label=${r.title}>
        <div class="gallery">
          ${this._photo(photos[index], r.id, r.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${icon(ICON_CLOSE, 18, 2.6)}
          </button>
          ${index > 0
            ? html`<button
                class="round-btn nav prev"
                aria-label="Poprzednie zdjęcie"
                @click=${() => (this._galleryIndex = index - 1)}
              >
                ${icon(ICON_PREV, 18, 2.6)}
              </button>`
            : nothing}
          ${index < photos.length - 1
            ? html`<button
                class="round-btn nav next"
                aria-label="Następne zdjęcie"
                @click=${() => (this._galleryIndex = index + 1)}
              >
                ${icon(ICON_NEXT, 18, 2.6)}
              </button>`
            : nothing}
          ${photos.length > 1
            ? html`<div class="dots">
                ${photos.map(
                  (_, i) => html`<span
                    class=${classMap({ dot: true, on: i === index })}
                    @click=${() => (this._galleryIndex = i)}
                  ></span>`,
                )}
              </div>`
            : nothing}
        </div>

        <div class="sheet-body">
          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${photos.length} ${plural(photos.length, "zdjęcie", "zdjęcia", "zdjęć")}</span>
          </div>
          <div class="thumbs">
            ${photos.map(
              (path, i) => html`
                <div class="thumb-wrap">
                  <button
                    class=${classMap({ thumb: true, on: i === index })}
                    aria-label=${`Pokaż zdjęcie ${i + 1}`}
                    @click=${() => (this._galleryIndex = i)}
                  >
                    ${this._photo(path, r.id, "")}
                  </button>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usuń zdjęcie ${i + 1}`}
                    ?disabled=${this._busy}
                    @click=${() => this._removePhoto(r, path)}
                  >
                    ${icon(ICON_CLOSE, 11, 3)}
                  </button>
                </div>
              `,
            )}
            <button class="thumb-add" ?disabled=${this._busy} @click=${() => this._addPhotos(r)}>
              ${icon(ICON_PLUS, 20, 2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="detail-head">
            <div class="detail-title">${r.title}</div>
            <button
              class="icon-btn"
              title="Usuń przepis"
              aria-label="Usuń przepis"
              @click=${() => this._deleteRecipe(r)}
            >
              ${icon(ICON_TRASH, 20, 2)}
            </button>
          </div>
          <div class="tags">${r.tags.map((t) => this._tagPill(t))}</div>
          <div class="country-row">
            <span class="field-label">Kraj</span>
            ${this._countrySelect(
              r.country ?? "",
              (country) => void this._call("update_recipe", { recipe_id: r.id, country }),
              "Kraj pochodzenia przepisu",
            )}
          </div>
          ${r.origin?.url
            ? r.origin.ref?.startsWith("wd:")
              ? html`<div class="sub">
                  Przepis napisany przez AI dla dania z
                  <a href=${r.origin.url} target="_blank" rel="noopener noreferrer">Wikipedii</a>.
                </div>`
              : html`<div class="sub">
                  Skopiowano z katalogu
                  <a href=${r.origin.url} target="_blank" rel="noopener noreferrer">TheMealDB</a>.
                </div>`
            : nothing}
          ${r.description ? html`<p class="sub">${r.description}</p>` : nothing}
          <div class="sub time-line">
            przygotowanie ${r.prep_minutes} min · gotowanie ${r.cook_minutes} min
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${() => (this._detailServings = Math.max(1, servings - 1))}
            >
              ${icon(ICON_MINUS, 18, 2.4)}
            </button>
            <div class="step-value">${servings} ${plural(servings, "porcja", "porcje", "porcji")}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${() => (this._detailServings = servings + 1)}
            >
              ${icon(ICON_PLUS, 18, 2.4)}
            </button>
          </div>

          ${r.ingredients.length
            ? html`
                <div class="field-label">Składniki</div>
                ${r.ingredients.map(
                  (ing) => html`
                    <div class="ing-row">
                      <span class="dot" style=${styleMap({ background: colorFor(ing.category) })}></span>
                      <span class="ing-name">
                        ${ing.name}${ing.optional ? html`<span class="sub"> · opcjonalnie</span>` : nothing}
                      </span>
                      <span class="ing-qty">${scaledQuantity(ing, scale)}</span>
                    </div>
                  `,
                )}
              `
            : nothing}

          ${r.steps.length
            ? html`
                <div class="field-label">Kroki</div>
                ${r.steps.map(
                  (text, i) => html`
                    <div class="step-row">
                      <span class="step-num">${i + 1}</span>
                      <span class="step-text">${text}</span>
                    </div>
                  `,
                )}
              `
            : nothing}

          ${tiles.length
            ? html`
                <div class="field-label">
                  Wartości odżywcze <span class="label-note">— na porcję</span>
                </div>
                <div class="nutrition">
                  ${tiles.map(
                    (t) => html`<div class="tile">
                      <div class="tile-value">${t.value}</div>
                      <div class="tile-label">${t.label}</div>
                    </div>`,
                  )}
                </div>
              `
            : nothing}

          <div class="sheet-actions">
            <button
              class="btn secondary"
              @click=${() => (this._sheet = { kind: "place", recipeId: r.id })}
            >
              Dodaj do planu
            </button>
            <button
              class="btn primary"
              ?disabled=${!r.steps.length}
              title=${r.steps.length ? "" : "Ten przepis nie ma kroków"}
              @click=${() => this._startCooking(r)}
            >
              Zacznij gotować
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private async _addPhotos(r: Recipe): Promise<void> {
    if (!this.hass) return;
    const files = await this._pickFiles(true);
    if (!files.length) return;
    this._busy = true;
    try {
      const paths: string[] = [];
      for (const file of files) paths.push(await uploadPhoto(this.hass, file));
      await this._call("update_recipe", { recipe_id: r.id, photos: [...r.photos, ...paths] });
      this._galleryIndex = r.photos.length + paths.length - 1;
      this._showToast(`Dodano zdjęcia: ${paths.length}`);
    } catch (err) {
      this._showToast(`Wysyłanie nie powiodło się: ${errorMessage(err)}`);
    } finally {
      this._busy = false;
    }
  }

  private async _removePhoto(r: Recipe, path: string): Promise<void> {
    this._busy = true;
    try {
      await this._call("update_recipe", {
        recipe_id: r.id,
        photos: r.photos.filter((p) => p !== path),
      });
      this._galleryIndex = Math.max(0, Math.min(this._galleryIndex, r.photos.length - 2));
    } finally {
      this._busy = false;
    }
  }

  private async _deleteRecipe(r: Recipe): Promise<void> {
    const planned = this._state.plan.filter((e) => e.recipe_id === r.id).length;
    const warning = planned
      ? `„${r.title}” jest w planie na ten tydzień (posiłki: ${planned}). Usunąć mimo to?`
      : `Usunąć „${r.title}”?`;
    if (!confirm(warning)) return;
    await this._call("delete_recipe", { recipe_id: r.id });
    this._closeSheet();
    this._showToast(`Usunięto „${r.title}”`);
  }

  // ---- recipe picker (choose a recipe for a slot) ------------------------

  private _renderPickerSheet(date: string, slot: string): TemplateResult {
    const recipes = this._filtered(this._pickerQuery, this._pickerTag);
    const dayIndex = this._week.indexOf(date);
    const label = `${relativeDayLabel(date, dayIndex)} · ${SLOT_LABELS[slot] ?? slot}`;

    return html`
      <div class="sheet" role="dialog" aria-label=${`Dodaj: ${label}`}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj: ${label}</div>
        <div class="sub">Wybierz przepis do tego posiłku.</div>

        <div class="search inset">
          ${SEARCH_ICON}
          <input
            placeholder="Szukaj przepisów…"
            aria-label="Szukaj przepisów"
            .value=${this._pickerQuery}
            @input=${(e: Event) => {
              this._pickerQuery = (e.target as HTMLInputElement).value;
              this._queuePickerSearch();
            }}
          />
          ${this._pickerQuery
            ? html`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${() => {
                  this._pickerQuery = "";
                  this._queuePickerSearch();
                }}
              >
                ${icon(ICON_CLOSE, 14, 2.4)}
              </button>`
            : nothing}
        </div>

        ${this._renderChips(filterableTags(this._state), this._pickerTag, (t) => {
          this._pickerTag = t;
          this._queuePickerSearch();
        })}

        <div class="field-label pick-section">Twoje przepisy</div>
        ${recipes.length === 0
          ? html`<div class="empty">Nic nie pasuje.</div>`
          : recipes.map(
              (r) => html`
                <div
                  class="pick-row"
                  role="button"
                  tabindex="0"
                  @click=${() => this._planRecipe(date, slot, r, r.servings)}
                  @keydown=${(e: KeyboardEvent) =>
                    e.key === "Enter" && this._planRecipe(date, slot, r, r.servings)}
                >
                  <span class="pick-thumb">${this._photo(r.photos[0], r.id, "")}</span>
                  <div class="pick-main">
                    <div class="pick-title">${r.title}</div>
                    <div class="sub">${this._meta(r)}</div>
                    <div class="tags">${r.tags.slice(0, 3).map((t) => this._tagPill(t))}</div>
                  </div>
                </div>
              `,
            )}

        ${this._renderPickerCatalog(date, slot)}
      </div>
    `;
  }

  // ---- picker: catalog section ---------------------------------------------

  private _renderPickerCatalog(date: string, slot: string): TemplateResult {
    const items = this._pickerCatalog;
    const query = this._pickerQuery.trim();
    let body: TemplateResult | TemplateResult[];
    if (this._catalogDownloading && !items.length) {
      body = html`<div class="empty">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty…
      </div>`;
    } else if (this._pickerCatalogLoading && !items.length) {
      body = html`<div class="empty">Szukam w katalogu…</div>`;
    } else if (!items.length) {
      body = html`<div class="empty">Nic w katalogu.</div>`;
    } else {
      body = items.map((item) => this._renderCatalogPickRow(date, slot, item));
    }

    return html`
      <div class="field-head pick-section">
        <div class="field-label">Z katalogu</div>
        <span class="sub">
          ${query
            ? `${this._pickerCatalogTotal} ${plural(this._pickerCatalogTotal, "przepis", "przepisy", "przepisów")}`
            : "losowe propozycje na dziś"}
        </span>
      </div>
      <div class="sub pick-hint">
        Wybrany przepis skopiuje się do Twoich przepisów, a potem trafi do planu.
      </div>
      ${body}
    `;
  }

  private _renderCatalogPickRow(date: string, slot: string, item: CatalogItem): TemplateResult {
    const busy = this._adoptingRef === item.ref;
    const meta = [countryLabel(item.countries[0]), "TheMealDB"].filter(Boolean).join(" · ");
    return html`
      <div
        class=${classMap({ "pick-row": true, busy, locked: !!this._adoptingRef && !busy })}
        role="button"
        tabindex="0"
        aria-busy=${busy}
        @click=${() => this._planCatalog(date, slot, item)}
        @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._planCatalog(date, slot, item)}
      >
        <span class="pick-thumb">${this._catalogThumb(item)}</span>
        <div class="pick-main">
          <div class="pick-title">${item.title}</div>
          <div class="sub">${meta}</div>
          <div class="tags">${item.tags.slice(0, 3).map((t) => this._tagPill(t))}</div>
        </div>
        ${busy ? html`<span class="sub">Kopiuję…</span>` : nothing}
      </div>
    `;
  }

  private _queuePickerSearch(): void {
    clearTimeout(this._pickerTimer);
    this._pickerTimer = window.setTimeout(() => void this._searchPickerCatalog(), 250);
  }

  /**
   * Full recipes only: a Wikidata idea has no method to copy, so it can't be
   * planned. With no query the picker shows a random dozen, the same all day.
   */
  private async _searchPickerCatalog(): Promise<void> {
    if (this._sheet?.kind !== "pick") return;
    const seq = ++this._pickerSeq;
    const query = this._pickerQuery.trim();
    this._pickerCatalogLoading = true;
    try {
      const res = (await this._call("catalog_search", {
        query,
        sources: ["mealdb"],
        tags: this._pickerTag ? [this._pickerTag] : [],
        sort: query ? "default" : "random",
        seed: Math.floor(Date.now() / 86_400_000),
        limit: 12,
      })) as CatalogSearchResult | undefined;
      if (!res || seq !== this._pickerSeq) return;

      // A dish already copied shows up among own recipes; don't offer it twice.
      const copied = new Set(this._state.recipes.map((r) => r.origin?.ref).filter(Boolean));
      this._pickerCatalog = res.items.filter((i) => !copied.has(i.ref));
      this._pickerCatalogTotal = res.total;

      const mealdb = res.status.sources.mealdb;
      this._catalogDownloading = mealdb.refreshing && mealdb.count === 0;
      if (this._catalogDownloading) {
        // First download: look again shortly, while the picker stays open.
        clearTimeout(this._pickerTimer);
        this._pickerTimer = window.setTimeout(() => void this._searchPickerCatalog(), 5000);
      }
    } catch {
      if (seq === this._pickerSeq) this._pickerCatalog = [];
    } finally {
      if (seq === this._pickerSeq) this._pickerCatalogLoading = false;
    }
  }

  /** Copy the dish into own recipes (or reuse the earlier copy), then plan it. */
  private async _planCatalog(date: string, slot: string, item: CatalogItem): Promise<void> {
    if (this._adoptingRef) return;
    this._adoptingRef = item.ref;
    try {
      const res = (await this._call("catalog_adopt", { ref: item.ref })) as AdoptResult;
      // The state push for the new recipe arrives before this reply.
      const recipe = recipeById(this._state, res.recipe_id);
      await this._call("set_plan", {
        date,
        slot,
        recipe_id: res.recipe_id,
        servings: recipe?.servings ?? 4,
      });
      this._sheet = null;
      const done = res.created
        ? `Skopiowano „${item.title}” do przepisów i dodano do planu`
        : `Dodano „${item.title}” do planu`;
      this._showToast(res.warnings.length ? `${done}. ${res.warnings[0]}` : done);
    } catch (err) {
      this._showToast(`Nie udało się dodać: ${errorMessage(err)}`);
    } finally {
      this._adoptingRef = "";
    }
  }

  // ---- placer (choose a day+slot for a recipe) ---------------------------

  private _renderPlaceSheet(): TemplateResult | typeof nothing {
    const r = this._detailRecipe;
    if (!r) return nothing;
    const servings = this._detailServings ?? r.servings;

    return html`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu">
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${r.title}” do planu</div>
        <div class="sub">Wybierz dzień i posiłek. Liczba porcji: ${servings}.</div>

        ${this._renderWeekSlots((date, slot) => this._planRecipe(date, slot, r, servings))}
      </div>
    `;
  }

  /** Same day+slot grid for a catalog dish: picking a slot copies it, then plans it. */
  private _renderPlaceCatalogSheet(item: CatalogItem): TemplateResult {
    const busy = this._adoptingRef === item.ref;
    return html`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu" aria-busy=${busy}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${item.title}” do planu</div>
        <div class="sub">
          ${busy
            ? "Kopiuję przepis do Twoich i dodaję do planu…"
            : "Wybierz dzień i posiłek. Przepis skopiuje się do Twoich przepisów (4 porcje)."}
        </div>
        ${this._renderWeekSlots((date, slot) => this._planCatalog(date, slot, item), busy)}
      </div>
    `;
  }

  private _renderWeekSlots(
    onPick: (date: string, slot: string) => void,
    disabled = false,
  ): TemplateResult {
    return html`<div class="place-grid">
      ${this._week.map(
        (date, index) => html`
          <div class="place-row">
            <div class="place-day">
              <span class="day-label">${relativeDayLabel(date, index)}</span>
              <span class="day-date">${shortDate(date)}</span>
            </div>
            <div class="place-slots">
              ${SLOTS.map((slot) => {
                const taken = planFor(this._state, date, slot);
                return html`<button
                  class=${classMap({ "place-slot": true, taken: !!taken })}
                  title=${taken ? "Zastąpi to, co jest tu zaplanowane" : ""}
                  ?disabled=${disabled}
                  @click=${() => onPick(date, slot)}
                >
                  ${SLOT_LABELS[slot] ?? slot}
                </button>`;
              })}
            </div>
          </div>
        `,
      )}
    </div>`;
  }

  private async _planRecipe(
    date: string,
    slot: string,
    recipe: Recipe,
    servings: number,
  ): Promise<void> {
    await this._call("set_plan", { date, slot, recipe_id: recipe.id, servings });
    this._sheet = null;
    this._showToast(`Dodano „${recipe.title}” do planu`);
  }

  // ---- add recipe -------------------------------------------------------

  /** Paste a URL, get the editor prefilled. Nothing is saved until "Add recipe". */
  private _renderImportBar(): TemplateResult {
    const canImport = !!this._importUrl.trim() && !this._importing && !this._busy;
    return html`
      <div class="import">
        <div class="import-row">
          <input
            class="input"
            type="url"
            inputmode="url"
            placeholder="Wklej adres przepisu…"
            aria-label="Adres przepisu do importu"
            .value=${this._importUrl}
            ?disabled=${this._importing}
            @input=${(e: Event) => (this._importUrl = (e.target as HTMLInputElement).value)}
            @keydown=${(e: KeyboardEvent) => e.key === "Enter" && canImport && void this._runImport()}
          />
          <button class="btn" ?disabled=${!canImport} @click=${this._runImport}>
            ${this._importing ? "Importowanie…" : "Importuj"}
          </button>
        </div>

        ${this._importSource === "ai_idea"
          ? html`<div class="sub">Przepis napisało AI na podstawie nazwy dania z katalogu.</div>`
          : this._importSource
            ? html`<div class="sub">
                Odczytano ze strony: ${SOURCE_LABELS[this._importSource] ?? this._importSource}${this._importUsedAi && this._importSource !== "ai"
                  ? ", poprawione przez AI"
                  : ""}. Sprawdź przed zapisaniem.
              </div>`
            : nothing}
        ${this._importWarnings.length
          ? html`<ul class="warnings">
              ${this._importWarnings.map((w) => html`<li>${w}</li>`)}
            </ul>`
          : nothing}
      </div>
    `;
  }

  private _renderAddSheet(): TemplateResult {
    const d = this._draft;
    const canSave = !!d.title.trim() && !this._busy;
    const photoCount = d.photos.length + d.importedPhotos.length;

    // The vocabulary, plus any tag the import brought in that isn't in it yet —
    // otherwise imported tags would be saved while showing as unselected.
    const vocab = this._state.tags.map((t) => t.name);
    const lower = new Set(vocab.map((v) => v.toLowerCase()));
    const chipTags = [...vocab, ...d.tags.filter((t) => !lower.has(t.toLowerCase()))];

    return html`
      <div class="sheet tall" role="dialog" aria-label="Dodaj przepis">
        ${this._grabber()}
        <div class="sheet-body">
          <div class="sheet-title">Dodaj przepis</div>

          ${this._renderImportBar()}

          <input
            class="input"
            placeholder="Tytuł…"
            aria-label="Tytuł przepisu"
            .value=${d.title}
            @input=${(e: Event) => this._patchDraft({ title: (e.target as HTMLInputElement).value })}
          />

          <div class="field-label">Kraj pochodzenia</div>
          ${this._countrySelect(
            d.country,
            (country) => this._patchDraft({ country }),
            "Kraj pochodzenia przepisu",
          )}

          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${photoCount} ${plural(photoCount, "zdjęcie", "zdjęcia", "zdjęć")}</span>
          </div>
          <div class="thumbs">
            ${d.importedPhotos.map(
              (path, i) => html`
                <div class="thumb-wrap">
                  <div class="thumb">${this._photo(path, path, "")}</div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usuń zaimportowane zdjęcie ${i + 1}`}
                    @click=${() => this._removeImportedPhoto(i)}
                  >
                    ${icon(ICON_CLOSE, 11, 3)}
                  </button>
                </div>
              `,
            )}
            ${d.photos.map(
              (p, i) => html`
                <div class="thumb-wrap">
                  <div class="thumb"><img class="photo" src=${p.url} alt="" /></div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usuń zdjęcie ${i + 1}`}
                    @click=${() => this._removeDraftPhoto(i)}
                  >
                    ${icon(ICON_CLOSE, 11, 3)}
                  </button>
                </div>
              `,
            )}
            <button class="thumb-add" @click=${this._addDraftPhotos}>
              ${icon(ICON_PLUS, 20, 2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="field-label">Tagi</div>
          <div class="chips wrap">
            ${chipTags.length === 0
              ? html`<span class="sub">Nie ma jeszcze tagów — dodaj je w ustawieniach.</span>`
              : chipTags.map(
                  (name) => html`<button
                    class=${classMap({ chip: true, active: d.tags.includes(name) })}
                    @click=${() =>
                      this._patchDraft({
                        tags: d.tags.includes(name)
                          ? d.tags.filter((x) => x !== name)
                          : [...d.tags, name],
                      })}
                  >
                    ${name}
                  </button>`,
                )}
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${() => this._patchDraft({ servings: Math.max(1, d.servings - 1) })}
            >
              ${icon(ICON_MINUS, 18, 2.4)}
            </button>
            <div class="step-value">${d.servings}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${() => this._patchDraft({ servings: d.servings + 1 })}
            >
              ${icon(ICON_PLUS, 18, 2.4)}
            </button>
          </div>

          <div class="field-label">Składniki</div>
          ${d.ingredients.map(
            (row, i) => html`
              <div class="ing-inputs">
                <input
                  class="input"
                  placeholder="Składnik…"
                  aria-label="Nazwa składnika"
                  .value=${row.name}
                  @input=${(e: Event) => this._patchIngredient(i, { name: (e.target as HTMLInputElement).value })}
                />
                <input
                  class="input small"
                  placeholder="Ilość"
                  aria-label="Ilość"
                  .value=${row.quantity}
                  @input=${(e: Event) => this._patchIngredient(i, { quantity: (e.target as HTMLInputElement).value })}
                />
                <input
                  class="input small"
                  placeholder="Jedn."
                  aria-label="Jednostka"
                  .value=${row.unit}
                  @input=${(e: Event) => this._patchIngredient(i, { unit: (e.target as HTMLInputElement).value })}
                />
                <input
                  class="input small"
                  placeholder="Kategoria"
                  aria-label="Kategoria"
                  .value=${row.category}
                  @input=${(e: Event) => this._patchIngredient(i, { category: (e.target as HTMLInputElement).value })}
                />
                <button
                  class="icon-btn"
                  aria-label="Usuń składnik"
                  @click=${() => this._removeIngredient(i)}
                >
                  ${icon(ICON_CLOSE, 16, 2.4)}
                </button>
              </div>
            `,
          )}
          <button
            class="link-btn"
            @click=${() => this._patchDraft({ ingredients: [...d.ingredients, blankIngredient()] })}
          >
            + Dodaj składnik
          </button>

          <div class="field-label">Kroki</div>
          <textarea
            class="input"
            placeholder="Jeden krok w każdej linii…"
            aria-label="Kroki"
            .value=${d.stepsText}
            @input=${(e: Event) =>
              this._patchDraft({ stepsText: (e.target as HTMLTextAreaElement).value })}
          ></textarea>

          <button class="btn primary block" ?disabled=${!canSave} @click=${this._saveRecipe}>
            ${this._busy ? "Zapisywanie…" : "Dodaj przepis"}
          </button>
        </div>
      </div>
    `;
  }

  private _patchDraft(patch: Partial<Draft>): void {
    this._draft = { ...this._draft, ...patch };
  }

  private _patchIngredient(index: number, patch: Partial<IngredientDraft>): void {
    this._patchDraft({
      ingredients: this._draft.ingredients.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
  }

  private _removeIngredient(index: number): void {
    const rest = this._draft.ingredients.filter((_, i) => i !== index);
    this._patchDraft({ ingredients: rest.length ? rest : [blankIngredient()] });
  }

  private _addDraftPhotos = async (): Promise<void> => {
    const files = await this._pickFiles(true);
    if (!files.length) return;
    // Staged locally and uploaded on save, so an abandoned draft leaves no files.
    this._patchDraft({
      photos: [...this._draft.photos, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))],
    });
  };

  private _removeDraftPhoto(index: number): void {
    URL.revokeObjectURL(this._draft.photos[index].url);
    this._patchDraft({ photos: this._draft.photos.filter((_, i) => i !== index) });
  }

  /** Drop an imported photo from the draft. The file itself is already stored;
   * not referencing it just leaves it orphaned, exactly as abandoning the sheet
   * after a manual upload would. */
  private _removeImportedPhoto(index: number): void {
    this._patchDraft({ importedPhotos: this._draft.importedPhotos.filter((_, i) => i !== index) });
  }

  // ---- import from a URL ------------------------------------------------

  private _resetImport(): void {
    this._importUrl = "";
    this._importing = false;
    this._importSource = "";
    this._importUsedAi = false;
    this._importWarnings = [];
  }

  /**
   * Read a recipe off a website and prefill the editor with it.
   *
   * The backend returns a draft and saves nothing, so what lands here is a
   * proposal the user reviews before tapping "Add recipe". Warnings ride along
   * and are shown rather than swallowed: they're how the user learns the steps
   * were trimmed, or that no AI is configured so categories are empty.
   */
  private _runImport = async (): Promise<void> => {
    const url = this._importUrl.trim();
    if (!url || this._importing) return;

    this._importing = true;
    this._importWarnings = [];
    this._importSource = "";
    this._importUsedAi = false;
    try {
      await this._applyImport((await this._call("import_url", { url })) as ImportResult);
    } catch (err) {
      this._showToast(`Import nie powiódł się: ${errorMessage(err)}`);
    } finally {
      this._importing = false;
    }
  };

  /** An import or AI draft into the editor; the user reviews it before saving. */
  private async _applyImport({ draft, source, used_ai, warnings }: ImportResult): Promise<void> {
    const ingredients = draft.ingredients.map((i) => ({
      name: i.name,
      // The backend keeps a numeric quantity numeric; the editor is text.
      quantity: i.quantity === "" ? "" : String(i.quantity),
      unit: i.unit,
      category: i.category,
    }));

    // Whatever was staged locally is superseded by the import.
    this._discardDraftPhotos();
    this._draft = {
      title: draft.title,
      tags: draft.tags,
      servings: draft.servings || 2,
      photos: [],
      ingredients: ingredients.length ? ingredients : [blankIngredient()],
      stepsText: draft.steps.join("\n"),
      description: draft.description,
      prepMinutes: draft.prep_minutes,
      cookMinutes: draft.cook_minutes,
      nutrition: draft.nutrition,
      sourceUrl: draft.source_url,
      // Keep a country set before the import (by hand, or from a catalog idea) when the site has none.
      country: draft.country || this._draft.country,
      importedPhotos: draft.photos,
      origin: draft.origin ?? {},
    };

    this._importSource = source;
    this._importUsedAi = used_ai;
    this._importWarnings = warnings;
    await this._signImported(draft.photos);
    this._showToast(
      draft.origin?.ref ? `AI napisało przepis „${draft.title}”` : `Zaimportowano „${draft.title}”`,
    );
  }

  private async _signImported(paths: string[]): Promise<void> {
    if (!this.hass || !paths.length) return;
    try {
      this._signed = { ...this._signed, ...(await signMedia(this.hass, paths)) };
    } catch {
      // Leave them unsigned; the thumb falls back to a placeholder tile.
    }
  }

  private _saveRecipe = async (): Promise<void> => {
    if (!this.hass) return;
    const d = this._draft;
    const title = d.title.trim();
    if (!title || this._busy) return;

    this._busy = true;
    try {
      // Imported photos are already stored; only the staged ones need uploading.
      const photos: string[] = [...d.importedPhotos];
      for (const p of d.photos) photos.push(await uploadPhoto(this.hass, p.file));

      await this._call("add_recipe", {
        title,
        tags: d.tags,
        servings: d.servings,
        photos,
        ingredients: d.ingredients
          .filter((i) => i.name.trim())
          .map((i) => ({
            name: i.name.trim(),
            quantity: i.quantity.trim(),
            unit: i.unit.trim(),
            category: i.category.trim(),
          })),
        steps: d.stepsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        // Only from an import; the editor has no fields for these.
        ...(d.description ? { description: d.description } : {}),
        ...(d.prepMinutes ? { prep_minutes: d.prepMinutes } : {}),
        ...(d.cookMinutes ? { cook_minutes: d.cookMinutes } : {}),
        ...(Object.keys(d.nutrition).length ? { nutrition: d.nutrition } : {}),
        ...(d.sourceUrl ? { source_url: d.sourceUrl } : {}),
        ...(d.country ? { country: d.country } : {}),
        ...(d.origin.ref ? { origin: d.origin } : {}),
      });

      this._discardDraftPhotos();
      this._draft = blankDraft();
      this._resetImport();
      this._sheet = null;
      this._showToast(`Dodano „${title}” do przepisów`);
    } catch (err) {
      this._showToast(`Nie udało się zapisać: ${errorMessage(err)}`);
    } finally {
      this._busy = false;
    }
  };

  // ---- cook mode --------------------------------------------------------

  private async _startCooking(r: Recipe): Promise<void> {
    this._cookStep = 0;
    this._sheet = { kind: "cook", recipeId: r.id };
    await this._requestWakeLock();
  }

  private async _requestWakeLock(): Promise<void> {
    const wakeLock = (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } })
      .wakeLock;
    if (!wakeLock) return;
    try {
      this._wakeLock = await wakeLock.request("screen");
      this._screenAwake = true;
    } catch {
      this._screenAwake = false; // denied or unsupported; cook mode still works
    }
  }

  private async _releaseWakeLock(): Promise<void> {
    this._screenAwake = false;
    const lock = this._wakeLock;
    this._wakeLock = null;
    if (lock) await lock.release().catch(() => undefined);
  }

  private _renderCookMode(): TemplateResult | typeof nothing {
    if (this._sheet?.kind !== "cook") return nothing;
    const r = recipeById(this._state, this._sheet.recipeId);
    if (!r || !r.steps.length) return nothing;

    const index = Math.min(this._cookStep, r.steps.length - 1);
    const isLast = index === r.steps.length - 1;

    return html`
      <div class="cook" role="dialog" aria-label=${`Gotowanie: ${r.title}`}>
        <div class="cook-head">
          <button class="icon-btn" aria-label="Zakończ gotowanie" @click=${this._closeSheet}>
            ${icon(ICON_CLOSE, 20, 2.4)}
          </button>
          <div class="cook-title">${r.title}</div>
          ${this._screenAwake ? html`<span class="awake">Ekran nie zgaśnie</span>` : nothing}
        </div>

        <div class="cook-progress">
          ${r.steps.map(
            (_, i) => html`<span class=${classMap({ "cook-dot": true, on: i <= index })}></span>`,
          )}
        </div>

        <div class="cook-body">
          <div class="cook-step-label">Krok ${index + 1} z ${r.steps.length}</div>
          <div class="cook-step-text">${r.steps[index]}</div>
        </div>

        <div class="cook-actions">
          <button
            class="btn secondary"
            ?disabled=${index === 0}
            @click=${() => (this._cookStep = Math.max(0, index - 1))}
          >
            Wstecz
          </button>
          <button
            class="btn primary"
            @click=${() => {
              if (!isLast) {
                this._cookStep = index + 1;
                return;
              }
              this._closeSheet();
              this._showToast("Smacznego!");
            }}
          >
            ${isLast ? "Gotowe" : "Dalej"}
          </button>
        </div>
      </div>
    `;
  }

  // ---- styles -----------------------------------------------------------

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        position: relative;
        /* HA wraps custom panels in <ha-panel-custom>, which has no height of
           its own, so 100% would collapse to the content height. */
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
        background: var(--primary-background-color);
      }

      /* --- chrome --- */
      .app-header {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        gap: 12px;
        flex: 0 0 auto;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        --mdc-icon-button-size: 40px;
      }
      .app-header .title {
        font-size: 20px;
      }
      .tabs {
        display: flex;
        flex: 0 0 auto;
        border-bottom: 1px solid var(--divider-color);
        background: var(--primary-background-color);
      }
      .tab {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        padding: 14px 4px 12px;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 0 transparent;
      }
      .tab.active {
        color: var(--primary-color);
        box-shadow: inset 0 -2px 0 0 var(--primary-color);
      }
      .content {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 16px 16px 96px;
      }
      .inner {
        max-width: 780px;
        margin: 0 auto;
      }
      .inner.wide {
        max-width: 1120px;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }

      /* --- shared bits --- */
      .sub {
        color: var(--secondary-text-color);
        font-size: 0.82rem;
      }
      .section-title {
        font-size: 1.15rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .section-sub {
        color: var(--secondary-text-color);
        font-size: 0.85rem;
        margin-bottom: 16px;
      }
      .empty {
        color: var(--secondary-text-color);
        text-align: center;
        padding: 56px 12px;
        line-height: 1.6;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex: 0 0 auto;
      }
      .tags {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .tag {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: 10px;
        text-transform: capitalize;
      }
      .icon-btn {
        min-width: 40px;
        min-height: 40px;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        border-radius: 50%;
      }
      .icon-btn:hover {
        background: var(--secondary-background-color);
      }
      .btn {
        border: none;
        border-radius: 14px;
        padding: 13px 20px;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
      }
      .btn.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .btn.secondary {
        background: none;
        color: var(--primary-text-color);
        border: 1px solid var(--divider-color);
      }
      .btn.block {
        width: 100%;
        margin-top: 22px;
        padding: 15px;
      }
      .btn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      .link-btn {
        background: none;
        border: none;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--primary-color);
        cursor: pointer;
        padding: 6px 0 8px;
      }
      .search {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 4px 12px;
        margin-bottom: 12px;
        color: var(--secondary-text-color);
      }
      .search.inset {
        background: var(--secondary-background-color);
      }
      .search input {
        border: none;
        outline: none;
        background: none;
        flex: 1 1 auto;
        font: inherit;
        font-size: 0.95rem;
        min-height: 40px;
        min-width: 0;
        color: var(--primary-text-color);
      }
      .chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
      }
      .chips.wrap {
        flex-wrap: wrap;
        overflow: visible;
      }
      .chip {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: 16px;
        padding: 8px 14px;
        cursor: pointer;
        white-space: nowrap;
        text-transform: capitalize;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .chip.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 15%, transparent);
      }
      .photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .placeholder {
        width: 100%;
        height: 100%;
      }

      /* --- recipes --- */
      .recipe-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 640px) {
        .recipe-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      .recipe-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .recipe-card > .photo,
      .recipe-card > .placeholder {
        height: 128px;
      }
      .recipe-body {
        padding: 12px 14px 14px;
      }
      .recipe-title {
        font-size: 0.98rem;
        font-weight: 600;
      }

      /* --- planner --- */
      .planner {
        display: grid;
        gap: 12px;
      }
      @media (min-width: 640px) {
        .planner {
          grid-template-columns: 1fr 1fr;
        }
      }
      .day-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
      }
      .day-head {
        display: flex;
        align-items: baseline;
        gap: 8px;
        padding: 12px 14px 4px;
      }
      .day-label {
        font-size: 0.95rem;
        font-weight: 600;
      }
      .day-date {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
      }
      .day-slots {
        padding: 2px 10px 10px;
      }
      .slot {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 4px;
      }
      .slot-name {
        width: 76px;
        flex: 0 0 auto;
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .slot-chip {
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 4px 6px 4px 8px;
        cursor: pointer;
      }
      .slot-thumb {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        flex: 0 0 auto;
      }
      .slot-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.86rem;
      }
      .slot-servings {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
      }
      .slot-chip .icon-btn {
        min-width: 30px;
        min-height: 30px;
      }
      .slot-add {
        flex: 1 1 auto;
        text-align: left;
        border: 1px dashed var(--divider-color);
        background: none;
        border-radius: 10px;
        padding: 11px 10px;
        font: inherit;
        font-size: 0.84rem;
        color: var(--secondary-text-color);
        cursor: pointer;
      }

      /* --- shopping --- */
      .group-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 18px 0 8px;
      }
      .group-name {
        font-size: 0.82rem;
        font-weight: 600;
      }
      .group-count {
        font-size: 0.72rem;
        color: var(--secondary-text-color);
      }
      .item-row {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 7px;
        cursor: pointer;
      }
      .checkbox {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1.6px solid var(--divider-color);
        color: var(--text-primary-color, #fff);
      }
      .checkbox.checked {
        border-color: transparent;
        background: var(--success-color, #43a047);
      }
      .item-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .item-name {
        font-size: 0.9rem;
      }
      .item-name.struck {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .item-for {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
        margin-top: 1px;
      }
      .item-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
        white-space: nowrap;
      }
      .export-spacer {
        height: 12px;
      }
      .export-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: var(--card-background-color);
        border-top: 1px solid var(--divider-color);
      }
      .export-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .export-count {
        font-size: 0.92rem;
        font-weight: 600;
      }

      /* --- fab --- */
      .fab {
        position: absolute;
        right: 18px;
        bottom: 22px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--primary-color) 40%, transparent);
      }

      /* --- sheets --- */
      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 40;
        background: rgba(0, 0, 0, 0.55);
        animation: backdropIn 0.18s ease;
      }
      @keyframes backdropIn {
        from {
          opacity: 0;
        }
      }
      @keyframes sheetUp {
        from {
          transform: translateY(100%);
        }
      }
      .sheet {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 41;
        max-width: 640px;
        margin: 0 auto;
        max-height: 92%;
        overflow-y: auto;
        border-radius: 20px 20px 0 0;
        background: var(--card-background-color);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.4);
        animation: sheetUp 0.22s cubic-bezier(0.32, 0.72, 0.35, 1);
        padding: 0 20px 24px;
      }
      .sheet.tall {
        padding: 0;
      }
      .sheet-body {
        padding: 6px 20px 28px;
      }
      .sheet-title {
        font-size: 1.08rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .grabber {
        width: 36px;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
        margin: 10px auto 8px;
      }
      .field-label {
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
        margin: 18px 0 8px;
      }
      .label-note {
        font-weight: 400;
        text-transform: none;
        letter-spacing: normal;
      }
      .field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .sheet-actions {
        display: flex;
        gap: 10px;
        margin-top: 24px;
      }
      .sheet-actions .btn {
        flex: 1 1 0;
      }

      /* --- import from a URL --- */
      .import {
        margin: 12px 0 18px;
        padding: 12px;
        border: 1px solid var(--divider-color);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .import-row {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .import-row .input {
        flex: 1 1 auto;
        min-width: 0;
      }
      .import-row .btn {
        flex: 0 0 auto;
        min-height: 48px;
      }
      .import .sub {
        display: block;
        margin-top: 8px;
      }
      .warnings {
        margin: 8px 0 0;
        padding-left: 18px;
        font-size: 0.85rem;
        line-height: 1.45;
        color: var(--warning-color, var(--secondary-text-color));
      }
      .input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 0.95rem;
        color: var(--primary-text-color);
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 12px;
        min-height: 44px;
        min-width: 0;
      }
      .input:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      textarea.input {
        min-height: 80px;
        resize: vertical;
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .step-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
      }
      .step-value {
        font-size: 0.95rem;
        font-weight: 600;
        min-width: 96px;
        text-align: center;
      }

      /* --- detail sheet --- */
      .gallery {
        position: relative;
        height: 220px;
        overflow: hidden;
        border-radius: 20px 20px 0 0;
        background: var(--secondary-background-color);
      }
      .round-btn {
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
      }
      .round-btn.close {
        top: 12px;
        right: 12px;
      }
      .round-btn.nav {
        top: 50%;
        transform: translateY(-50%);
      }
      .round-btn.prev {
        left: 10px;
      }
      .round-btn.next {
        right: 10px;
      }
      .dots {
        position: absolute;
        bottom: 10px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        gap: 5px;
        z-index: 2;
      }
      .dots .dot {
        width: 6px;
        height: 6px;
        border-radius: 3px;
        cursor: pointer;
        transition: width 0.2s;
        background: rgba(255, 255, 255, 0.55);
      }
      .dots .dot.on {
        width: 16px;
        background: #fff;
      }
      .thumbs {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        padding: 4px 2px 6px;
      }
      .thumb-wrap {
        position: relative;
        flex: 0 0 auto;
      }
      .thumb {
        width: 56px;
        height: 56px;
        padding: 0;
        border: none;
        border-radius: 9px;
        overflow: hidden;
        cursor: pointer;
        background: var(--secondary-background-color);
      }
      .thumb.on {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }
      .thumb-remove {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 20px;
        height: 20px;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        background: var(--error-color, #db4437);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .thumb-add {
        width: 56px;
        height: 56px;
        flex: 0 0 auto;
        border-radius: 9px;
        border: 1.5px dashed var(--divider-color);
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        font: inherit;
        font-size: 0.66rem;
        font-weight: 600;
      }
      .detail-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
      }
      .detail-title {
        flex: 1 1 auto;
        font-size: 1.2rem;
        font-weight: 700;
      }
      .time-line {
        margin-top: 10px;
      }
      .ing-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .ing-name {
        flex: 1 1 auto;
        font-size: 0.88rem;
      }
      .ing-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        white-space: nowrap;
      }
      .ing-inputs {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr auto;
        gap: 6px;
        margin-bottom: 6px;
      }
      @media (max-width: 560px) {
        .ing-inputs {
          grid-template-columns: 1fr 1fr auto;
        }
      }
      .step-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 8px 0;
      }
      .step-num {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--secondary-background-color);
        font-size: 0.76rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        margin-top: 1px;
      }
      .step-text {
        font-size: 0.88rem;
        line-height: 1.5;
      }
      .nutrition {
        display: flex;
        gap: 8px;
      }
      .tile {
        flex: 1 1 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 10px 6px;
        text-align: center;
      }
      .tile-value {
        font-size: 1.05rem;
        font-weight: 700;
      }
      .tile-label {
        font-size: 0.7rem;
        color: var(--secondary-text-color);
      }

      /* --- picker / placer --- */
      .pick-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 8px;
        border-radius: 12px;
        cursor: pointer;
      }
      .pick-row:hover {
        background: var(--secondary-background-color);
      }
      .pick-thumb {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        overflow: hidden;
        flex: 0 0 auto;
      }
      .pick-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .pick-title {
        font-size: 0.9rem;
        font-weight: 500;
      }
      .pick-row .tags {
        margin-top: 4px;
      }
      .pick-row.busy {
        background: var(--secondary-background-color);
        cursor: progress;
      }
      .pick-row.locked {
        opacity: 0.5;
        pointer-events: none;
      }
      .pick-section {
        margin-top: 16px;
      }
      .pick-hint {
        margin: 2px 0 6px;
      }
      .country-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 10px 0 4px;
      }
      .country-row .field-label {
        margin: 0;
      }
      .country-select {
        min-height: 40px;
        padding: 8px 10px;
      }
      .country-row .country-select {
        width: auto;
        flex: 1 1 auto;
        max-width: 280px;
      }
      .place-grid {
        margin-top: 14px;
      }
      .place-row {
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .place-row:last-child {
        border-bottom: none;
      }
      .place-day {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 6px;
      }
      .place-slots {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }
      .place-slot {
        font: inherit;
        font-size: 0.76rem;
        font-weight: 600;
        padding: 10px 4px;
        border-radius: 10px;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .place-slot.taken {
        border-style: dashed;
        color: var(--secondary-text-color);
      }
      .place-slot:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .place-slot[disabled] {
        opacity: 0.5;
        cursor: progress;
      }

      /* --- odkrywaj --- */
      .ask {
        background: color-mix(in srgb, var(--primary-color) 7%, var(--card-background-color));
        border: 1px solid color-mix(in srgb, var(--primary-color) 30%, var(--divider-color));
        border-radius: 16px;
        padding: 12px 14px;
        margin-bottom: 14px;
      }
      .ask-label {
        display: block;
        font-weight: 700;
        margin-bottom: 8px;
      }
      .ask-row {
        display: flex;
        gap: 8px;
      }
      .ask-row .input {
        flex: 1 1 auto;
        min-width: 0;
      }
      .ask-row .btn {
        padding: 10px 18px;
        flex: 0 0 auto;
      }
      .ask-foot {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 16px;
        margin-top: 8px;
      }
      .ask-foot .full-only {
        margin-left: 0;
      }
      .suggestions {
        margin-top: 10px;
      }
      .suggest-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .suggest-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 0;
        border-top: 1px solid var(--divider-color);
        cursor: pointer;
      }
      .suggest-reason {
        font-size: 0.85rem;
        margin-top: 3px;
        line-height: 1.4;
      }
      .dish-plan.inline {
        margin: 0;
        flex: 0 0 auto;
      }
      .empty.small {
        padding: 18px 12px;
      }
      @media (max-width: 480px) {
        .ask-row {
          flex-direction: column;
        }
        .suggest-row {
          flex-wrap: wrap;
        }
        .suggest-row .pick-main {
          flex: 1 1 calc(100% - 60px);
          min-width: 0;
        }
        .dish-plan.inline {
          margin-left: 56px;
        }
      }
      .map-bar {
        display: flex;
        align-items: center;
        gap: 8px 14px;
        flex-wrap: wrap;
        margin: 2px 0 10px;
      }
      .map-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        border: none;
        background: none;
        padding: 6px 2px;
        font: inherit;
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--primary-text-color);
        cursor: pointer;
      }
      .full-only {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-left: auto;
        font-size: 0.82rem;
        color: var(--secondary-text-color);
        cursor: pointer;
      }
      .full-only input {
        accent-color: var(--primary-color);
        width: 16px;
        height: 16px;
        margin: 0;
      }
      .roll-btn {
        padding: 10px 16px;
      }
      .map-hint {
        margin: 6px 2px 10px;
        font-size: 0.76rem;
      }
      .country-strip {
        margin-bottom: 4px;
      }
      .country-strip .chip {
        text-transform: none;
      }
      .strip-more {
        flex: 0 0 auto;
        white-space: nowrap;
      }
      .roll-banner {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px 14px;
        padding: 12px 16px;
        margin: 4px 0 14px;
        border-radius: 16px;
        border: 1px solid color-mix(in srgb, var(--accent-color, #ff9800) 55%, transparent);
        background: color-mix(in srgb, var(--accent-color, #ff9800) 12%, var(--card-background-color));
        animation: roll-in 0.35s ease-out;
      }
      @keyframes roll-in {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
      }
      .roll-flag {
        font-size: 2rem;
        line-height: 1;
      }
      .roll-text {
        flex: 1 1 160px;
      }
      .roll-title {
        font-weight: 700;
        font-size: 1.02rem;
      }
      .roll-dish {
        padding: 9px 16px;
      }
      @media (max-width: 480px) {
        .full-only {
          margin-left: 0;
        }
        .roll-btn {
          width: 100%;
        }
      }
      .discover-bar {
        display: flex;
        gap: 8px;
        align-items: flex-start;
      }
      .discover-bar .search {
        flex: 1 1 auto;
      }
      .filter-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 50px;
        padding: 0 14px;
        border-radius: 12px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 0.88rem;
        font-weight: 600;
        cursor: pointer;
      }
      .filter-toggle.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .count-badge {
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        box-sizing: border-box;
        border-radius: 10px;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        font-size: 0.72rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .filters {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        padding: 12px 14px 6px;
        margin-bottom: 14px;
      }
      .filter-row {
        display: flex;
        align-items: center;
        gap: 8px 10px;
        flex-wrap: wrap;
        padding: 6px 0;
      }
      .filter-row .chips {
        padding-bottom: 0;
        flex: 1 1 0;
        min-width: 0;
      }
      .filter-label {
        flex: 0 0 76px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .filter-row select + .filter-label {
        flex-basis: auto;
        margin-left: 10px;
      }
      .filter-hint {
        margin: -2px 0 6px 86px;
        font-size: 0.76rem;
      }
      .chip.facet-chip {
        text-transform: none;
      }
      .chip.facet-chip[disabled] {
        opacity: 0.4;
        cursor: default;
      }
      .chip-count {
        margin-left: 6px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      .chip.active .chip-count {
        color: inherit;
      }
      .chip.removable {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        text-transform: none;
      }
      .filter-select {
        width: auto;
        min-width: 0;
        padding: 7px 10px;
        font-size: 0.82rem;
        border-radius: 16px;
      }
      .country-filter {
        max-width: 230px;
      }
      .ing-filters {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        gap: 8px;
        grid-template-columns: 1fr 1fr;
      }
      .term-filter {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-content: flex-start;
      }
      .term-filter .input {
        flex: 1 1 100%;
        padding: 8px 12px;
        font-size: 0.85rem;
      }
      .active-filters {
        flex-wrap: wrap;
        overflow: visible;
      }
      .notice {
        background: var(--secondary-background-color);
        border-radius: 12px;
        padding: 10px 14px;
        margin: 10px 0 12px;
        font-size: 0.85rem;
        line-height: 1.5;
      }
      .notice.error {
        background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      }
      .notice .link-btn {
        padding: 0 0 0 6px;
      }
      .results-head {
        display: flex;
        justify-content: space-between;
        margin: 4px 2px 10px;
      }
      .dish-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
      }
      @media (max-width: 480px) {
        .dish-grid {
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .filter-label {
          flex-basis: 100%;
        }
        .filter-hint {
          margin-left: 0;
        }
        .ing-filters {
          grid-template-columns: 1fr;
        }
      }
      .dish-card {
        position: relative;
        display: flex;
        flex-direction: column;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .dish-card:hover,
      .dish-card:focus-visible {
        border-color: var(--primary-color);
      }
      .dish-photo {
        position: relative;
        height: 132px;
        background: var(--secondary-background-color);
      }
      .badge {
        position: absolute;
        top: 8px;
        left: 8px;
        font-size: 0.68rem;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
      }
      .badge.mine,
      .badge.copied {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .badge.wikidata {
        background: rgba(0, 0, 0, 0.6);
        color: #ffe9a8;
      }
      .badge.inline {
        position: static;
      }
      .dish-body {
        padding: 10px 12px 12px;
        flex: 1 1 auto;
      }
      .dish-title {
        font-size: 0.92rem;
        font-weight: 600;
        line-height: 1.3;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .dish-en {
        font-style: italic;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dish-meta {
        margin-top: 4px;
      }
      .dish-card .tags {
        margin-top: 6px;
      }
      .dish-plan {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin: 0 12px 12px;
        padding: 8px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .dish-plan:hover {
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
      }
      .dish-origin {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
      }
      .origin-chip {
        font-size: 0.8rem;
        padding: 3px 10px;
        border-radius: 10px;
        background: var(--secondary-background-color);
      }
      .dish-desc {
        font-size: 0.9rem;
        line-height: 1.5;
        margin: 14px 0 0;
      }
      .dish-links {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 18px;
        margin-top: 14px;
      }
      .dish-links a {
        text-decoration: none;
      }

      /* --- cook mode --- */
      .cook {
        position: absolute;
        inset: 0;
        z-index: 50;
        background: var(--primary-background-color);
        display: flex;
        flex-direction: column;
      }
      .cook-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
      }
      .cook-title {
        flex: 1 1 auto;
        text-align: center;
        font-size: 0.92rem;
        font-weight: 600;
      }
      .awake {
        font-size: 0.68rem;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 10px;
        color: var(--success-color, #43a047);
        background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
      }
      .cook-progress {
        display: flex;
        gap: 5px;
        padding: 0 16px 8px;
      }
      .cook-dot {
        flex: 1 1 0;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
      }
      .cook-dot.on {
        background: var(--primary-color);
      }
      .cook-body {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 14px;
        padding: 24px 30px;
      }
      .cook-step-label {
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .cook-step-text {
        font-size: 1.5rem;
        font-weight: 600;
        line-height: 1.4;
        max-width: 22ch;
      }
      .cook-actions {
        display: flex;
        gap: 10px;
        padding: 16px 20px 26px;
      }
      .cook-actions .btn {
        flex: 1 1 0;
      }

      /* --- tag settings --- */
      .header-btn {
        color: inherit;
        margin-left: auto;
      }
      .header-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .sheet-head {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .sheet-head-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .new-tag {
        display: flex;
        gap: 8px;
        margin: 16px 0 4px;
      }
      .new-tag .input {
        flex: 1 1 auto;
      }
      .tag-list {
        padding-bottom: 8px;
      }
      .tag-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .tag-row:last-child {
        border-bottom: none;
      }
      .tag-row.editing {
        flex-wrap: wrap;
      }
      .tag-row.editing .input {
        flex: 1 1 180px;
      }
      .tag-usage {
        flex: 1 1 auto;
        text-align: right;
      }
      .icon-btn[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .icon-btn[disabled]:hover {
        background: none;
      }
      .swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1 1 100%;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 700;
      }
      .swatch.on {
        border-color: var(--primary-text-color);
      }
      .swatch.auto {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
        border-color: var(--divider-color);
      }
      .swatch.auto.on {
        border-color: var(--primary-text-color);
      }
      .tag-row-actions {
        margin-left: auto;
      }

      /* --- toast --- */
      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translate(-50%, 12px);
        }
      }
      .toast {
        position: absolute;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 60;
        width: max-content;
        max-width: min(80%, 560px);
        /* Wraps: a catalog copy appends a warning that must be read whole. */
        white-space: normal;
        text-align: center;
        line-height: 1.35;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 18px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        animation: toastIn 0.2s ease;
      }
    `,
  ];
}

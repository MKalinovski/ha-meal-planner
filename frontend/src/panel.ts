import { html, css, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { HaBaseElement } from "./ha/base-element";
import { sharedStyles } from "./ha/styles";
import { callBackend, signMedia, subscribeState, uploadPhoto } from "./ha/ws";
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
  type AggregateItem,
  type ImportResult,
  type MealState,
  type Recipe,
  plural,
} from "./state";

type Tab = "recipes" | "planner" | "shopping";
const TAB_LABEL: Record<Tab, string> = { recipes: "Przepisy", planner: "Plan", shopping: "Zakupy" };

type Sheet =
  | { kind: "detail"; recipeId: string }
  /** Choose a recipe for a known day+slot (planner "+ Add meal"). */
  | { kind: "pick"; date: string; slot: string }
  /** Choose a day+slot for a known recipe (detail "Add to plan"). */
  | { kind: "place"; recipeId: string }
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
  /** Photos the importer already stored server-side, as served paths. */
  importedPhotos: string[];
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
  importedPhotos: [],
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
    clearTimeout(this._toastTimer);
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
    this._toastTimer = window.setTimeout(() => (this._toast = ""), 2600);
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
    return minutes ? `${servings} · ${minutes} min` : servings;
  }

  /** Only keep ticks for lines that still exist in the current merge. */
  private get _activeChecked(): string[] {
    const keys = new Set(this._items.map((i) => i.key));
    return this._checked.filter((k) => keys.has(k));
  }

  // ---- render -----------------------------------------------------------

  protected override render(): TemplateResult {
    const tabs: Tab[] = ["recipes", "planner", "shopping"];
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
        ${tabs.map(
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
        <div class="inner">
          ${this._tab === "recipes"
            ? this._renderRecipes()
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
                this._sheet = { kind: "pick", date, slot };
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
            @input=${(e: Event) => (this._pickerQuery = (e.target as HTMLInputElement).value)}
          />
          ${this._pickerQuery
            ? html`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${() => (this._pickerQuery = "")}
              >
                ${icon(ICON_CLOSE, 14, 2.4)}
              </button>`
            : nothing}
        </div>

        ${this._renderChips(filterableTags(this._state), this._pickerTag, (t) => (this._pickerTag = t))}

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
      </div>
    `;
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

        <div class="place-grid">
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
                      @click=${() => this._planRecipe(date, slot, r, servings)}
                    >
                      ${SLOT_LABELS[slot] ?? slot}
                    </button>`;
                  })}
                </div>
              </div>
            `,
          )}
        </div>
      </div>
    `;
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

        ${this._importSource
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
      const { draft, source, used_ai, warnings } = (await this._call("import_url", {
        url,
      })) as ImportResult;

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
        importedPhotos: draft.photos,
      };

      this._importSource = source;
      this._importUsedAi = used_ai;
      this._importWarnings = warnings;
      await this._signImported(draft.photos);
      this._showToast(`Zaimportowano „${draft.title}”`);
    } catch (err) {
      this._showToast(`Import nie powiódł się: ${errorMessage(err)}`);
    } finally {
      this._importing = false;
    }
  };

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
        height: 100%;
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
        max-width: 80%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 24px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        animation: toastIn 0.2s ease;
      }
    `,
  ];
}

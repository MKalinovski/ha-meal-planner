// The Odkrywaj world map. Draws pre-projected country paths from world.json
// (built by build-world.mjs, served next to the bundle), colours each country by
// how many dishes it has under the current filters, and reports clicks. No map
// library at runtime: zoom and pan are just the SVG viewBox.

import { LitElement, css, html, nothing, svg, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { countryLabel } from "./country";
import { plural } from "./state";

interface WorldCountry {
  /** ISO alpha-2. */
  c: string;
  /** SVG path in map units. */
  d: string;
  /** Bounds of the main landmass: x0, y0, x1, y1. */
  b: [number, number, number, number];
  /** Centroid of the main landmass. */
  p: [number, number];
  /** Too small to tap at world zoom: drawn with a dot as well. */
  s?: 1;
}

interface World {
  w: number;
  h: number;
  countries: WorldCountry[];
  /** Land without a country code (Somaliland, N. Cyprus…): drawn, not clickable. */
  land: string[];
}

type View = [number, number, number, number];

export interface CountryClickDetail {
  code: string;
  /** Shift/Ctrl/Cmd-click: add to the selection instead of replacing it. */
  add: boolean;
}

let worldPromise: Promise<World> | undefined;

/** world.json sits next to the bundle; reuse the bundle's ?v= so a rebuild busts the cache. */
function loadWorld(): Promise<World> {
  worldPromise ??= (async () => {
    const url = new URL("world.json", import.meta.url);
    url.search = new URL(import.meta.url).search;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as World;
  })();
  worldPromise.catch(() => (worldPromise = undefined));
  return worldPromise;
}

const MAX_ZOOM = 10;
/** Pointer travel (px) after which a press is a drag, not a click. */
const DRAG_SLOP = 5;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class MealWorldMap extends LitElement {
  /** Dishes per country under the current filters (the country facet). */
  @property({ attribute: false }) public counts: Record<string, number> = {};
  @property({ attribute: false }) public selected: string[] = [];
  /** Zoom to this country and make it pulse; `seq` re-triggers the same country. */
  @property({ attribute: false }) public zoomTarget: { code: string; seq: number } | null = null;

  @state() private _world: World | null = null;
  @state() private _error = "";
  @state() private _view: View = [0, 0, 1000, 500];
  /** `flip`: near the right edge, so the tooltip opens to the left of the pointer. */
  @state() private _hover: { code: string; x: number; y: number; flip: boolean } | null = null;
  @state() private _width = 0;
  @state() private _pulse = "";

  private _pointers = new Map<number, { x: number; y: number }>();
  private _press: { x: number; y: number; view: View; code: string; moved: boolean } | null = null;
  private _pinch: { dist: number; view: View; cx: number; cy: number } | null = null;
  private _frame = 0;
  private _resize?: ResizeObserver;

  public override connectedCallback(): void {
    super.connectedCallback();
    loadWorld().then(
      (world) => {
        this._world = world;
        this._view = [0, 0, world.w, world.h];
        if (this.zoomTarget) this._zoomTo(this.zoomTarget.code);
      },
      (err: unknown) => (this._error = err instanceof Error ? err.message : String(err)),
    );
    this._resize = new ResizeObserver(([entry]) => (this._width = entry.contentRect.width));
    this._resize.observe(this);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    cancelAnimationFrame(this._frame);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("zoomTarget") && this.zoomTarget && this._world) this._zoomTo(this.zoomTarget.code);
  }

  // ---- view -------------------------------------------------------------

  /** Keep the view inside the map and the zoom between 1× and MAX_ZOOM. */
  private _clamp([x, y, w]: View): View {
    const world = this._world!;
    const width = Math.min(world.w, Math.max(world.w / MAX_ZOOM, w));
    const height = (width * world.h) / world.w;
    return [
      Math.min(Math.max(x, 0), world.w - width),
      Math.min(Math.max(y, 0), world.h - height),
      width,
      height,
    ];
  }

  private _animateTo(target: View, ms = 650): void {
    cancelAnimationFrame(this._frame);
    const from = this._view;
    const to = this._clamp(target);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = ease(t);
      this._view = from.map((v, i) => v + (to[i] - v) * e) as View;
      if (t < 1) this._frame = requestAnimationFrame(step);
    };
    this._frame = requestAnimationFrame(step);
  }

  private _zoomTo(code: string): void {
    const world = this._world;
    const country = world?.countries.find((c) => c.c === code);
    this._pulse = code;
    if (!world || !country) return;
    const [x0, y0, x1, y1] = country.b;
    // Room around the country, but never closer than MAX_ZOOM nor wider than a sixth of
    // the world, so a neighbour or two stay in view for orientation.
    const width = Math.max((x1 - x0) * 2.6, ((y1 - y0) * 2.6 * world.w) / world.h, world.w / 6);
    const height = (width * world.h) / world.w;
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    this._animateTo([cx - width / 2, cy - height / 2, width, height], 800);
  }

  private _zoomBy(factor: number, cx?: number, cy?: number): void {
    const [x, y, w, h] = this._view;
    const px = cx ?? x + w / 2;
    const py = cy ?? y + h / 2;
    const nw = w / factor;
    const nh = h / factor;
    this._animateTo([px - ((px - x) * nw) / w, py - ((py - y) * nh) / h, nw, nh], 220);
  }

  private _reset = (): void => {
    if (this._world) this._animateTo([0, 0, this._world.w, this._world.h]);
  };

  /** Screen point -> map units. */
  private _toMap(clientX: number, clientY: number): [number, number] {
    const svgEl = this.renderRoot.querySelector("svg");
    const rect = svgEl!.getBoundingClientRect();
    const [x, y, w, h] = this._view;
    return [x + ((clientX - rect.left) / rect.width) * w, y + ((clientY - rect.top) / rect.height) * h];
  }

  /** Map units per screen pixel. */
  private get _unitsPerPx(): number {
    return this._width ? this._view[2] / this._width : 1;
  }

  // ---- pointer ----------------------------------------------------------

  private _onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cancelAnimationFrame(this._frame);
    if (this._pointers.size === 1) {
      const code = (e.target as Element).getAttribute("data-code") ?? "";
      this._press = { x: e.clientX, y: e.clientY, view: this._view, code, moved: false };
    } else if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      const [cx, cy] = this._toMap((a.x + b.x) / 2, (a.y + b.y) / 2);
      this._pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), view: this._view, cx, cy };
      this._press = null;
    }
  };

  private _onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === "mouse" && !this._pointers.size) {
      const code = (e.target as Element).getAttribute("data-code");
      const rect = this.getBoundingClientRect();
      this._hover = code
        ? { code, x: e.clientX - rect.left, y: e.clientY - rect.top, flip: e.clientX - rect.left > rect.width * 0.65 }
        : null;
    }
    if (!this._pointers.has(e.pointerId)) return;
    this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this._pinch && this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      const factor = Math.hypot(a.x - b.x, a.y - b.y) / (this._pinch.dist || 1);
      const [x, y, w, h] = this._pinch.view;
      const { cx, cy } = this._pinch;
      const nw = w / factor;
      const nh = h / factor;
      this._view = this._clamp([cx - ((cx - x) * nw) / w, cy - ((cy - y) * nh) / h, nw, nh]);
      return;
    }

    const press = this._press;
    if (!press) return;
    const dx = e.clientX - press.x;
    const dy = e.clientY - press.y;
    if (!press.moved && Math.hypot(dx, dy) < DRAG_SLOP) return;
    press.moved = true;
    this._hover = null;
    const [x, y, w, h] = press.view;
    const scale = w / (this._width || 1);
    this._view = this._clamp([x - dx * scale, y - dy * scale, w, h]);
  };

  private _onPointerUp = (e: PointerEvent): void => {
    if (!this._pointers.delete(e.pointerId)) return;
    const press = this._press;
    if (press && !press.moved && press.code && e.type === "pointerup") {
      const add = e.shiftKey || e.ctrlKey || e.metaKey;
      this.dispatchEvent(
        new CustomEvent<CountryClickDetail>("country-click", {
          detail: { code: press.code, add },
          bubbles: true,
          composed: true,
        }),
      );
    }
    if (this._pointers.size < 2) this._pinch = null;
    if (!this._pointers.size) this._press = null;
  };

  /** Ctrl/⌘ + wheel (and trackpad pinch, which arrives as ctrl+wheel) zooms; plain wheel scrolls the page. */
  private _onWheel = (e: WheelEvent): void => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const [cx, cy] = this._toMap(e.clientX, e.clientY);
    const factor = Math.exp(-e.deltaY * 0.01);
    const [x, y, w, h] = this._view;
    const nw = w / factor;
    const nh = h / factor;
    cancelAnimationFrame(this._frame);
    this._view = this._clamp([cx - ((cx - x) * nw) / w, cy - ((cy - y) * nh) / h, nw, nh]);
  };

  // ---- render -----------------------------------------------------------

  protected override render() {
    if (this._error) {
      return html`<div class="msg">Nie udało się wczytać mapy (${this._error}).</div>`;
    }
    const world = this._world;
    if (!world) return html`<div class="msg">Wczytuję mapę…</div>`;

    const counts = this.counts;
    const max = Math.max(1, ...Object.values(counts));
    const logMax = Math.log1p(max);
    const fill = (n: number) =>
      `color-mix(in srgb, var(--primary-color) ${Math.round(22 + 70 * (Math.log1p(n) / logMax))}%, var(--card-background-color))`;
    const zoomed = this._view[2] < world.w - 0.5;
    const dot = 3.4 * this._unitsPerPx;
    const hover = this._hover;
    const hoverCount = hover ? (counts[hover.code] ?? 0) : 0;

    return html`
      <div class="wrap">
        <svg
          class=${zoomed ? "zoomed" : ""}
          viewBox=${this._view.join(" ")}
          style=${`aspect-ratio: ${world.w} / ${world.h}`}
          role="img"
          aria-label="Mapa świata. Kolor kraju pokazuje, ile ma dań; kliknięcie pokazuje dania tego kraju."
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @pointerleave=${() => (this._hover = null)}
          @wheel=${this._onWheel}
        >
          ${world.land.map((d) => svg`<path class="land" d=${d}></path>`)}
          ${world.countries.map((c) => {
            const n = counts[c.c] ?? 0;
            const cls = [
              "country",
              n ? "has" : "none",
              this.selected.includes(c.c) ? "sel" : "",
              this._pulse === c.c ? "pulse" : "",
              hover?.code === c.c ? "hover" : "",
            ].join(" ");
            return svg`<path class=${cls} d=${c.d} data-code=${n ? c.c : nothing}
              style=${n ? `fill: ${fill(n)}` : ""}></path>`;
          })}
          ${world.countries
            .filter((c) => c.s && counts[c.c])
            .map(
              (c) => svg`<circle
                class=${`dot ${this.selected.includes(c.c) ? "sel" : ""} ${this._pulse === c.c ? "pulse" : ""}`}
                cx=${c.p[0]} cy=${c.p[1]} r=${dot} data-code=${c.c}
                style=${`fill: ${fill(counts[c.c])}`}></circle>`,
            )}
        </svg>
        ${hover
          ? html`<div
              class=${hover.flip ? "tip flip" : "tip"}
              style=${`left: ${hover.x}px; top: ${hover.y}px`}
              role="presentation"
            >
              ${countryLabel(hover.code)} ·
              ${hoverCount} ${plural(hoverCount, "danie", "dania", "dań")}
            </div>`
          : nothing}
        <div class="zoom">
          <button aria-label="Przybliż" title="Przybliż" @click=${() => this._zoomBy(1.8)}>+</button>
          <button aria-label="Oddal" title="Oddal" @click=${() => this._zoomBy(1 / 1.8)}>−</button>
          ${zoomed
            ? html`<button aria-label="Cały świat" title="Cały świat" @click=${this._reset}>⤢</button>`
            : nothing}
        </div>
      </div>
    `;
  }

  static override styles = css`
    :host {
      display: block;
      /* Keep the whole map within ~400 px of height on wide screens. */
      max-width: 900px;
      margin: 0 auto;
    }
    .wrap {
      position: relative;
      border-radius: 14px;
      overflow: hidden;
      background: color-mix(in srgb, var(--primary-color) 6%, var(--secondary-background-color));
    }
    .msg {
      padding: 48px 12px;
      text-align: center;
      color: var(--secondary-text-color);
      font-size: 0.85rem;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
    }
    svg.zoomed {
      touch-action: none;
    }
    svg:active {
      cursor: grabbing;
    }
    path,
    circle {
      stroke: var(--card-background-color);
      stroke-width: 0.6px;
      vector-effect: non-scaling-stroke;
      stroke-linejoin: round;
    }
    .land,
    .country.none {
      fill: color-mix(in srgb, var(--secondary-text-color) 18%, var(--card-background-color));
    }
    .country.has,
    .dot {
      cursor: pointer;
      transition: fill 0.25s;
    }
    .country.hover,
    .dot:hover {
      stroke: var(--primary-text-color);
      stroke-width: 1.2px;
    }
    .country.sel,
    .dot.sel {
      fill: var(--accent-color, #ff9800) !important;
      stroke: var(--primary-text-color);
      stroke-width: 1.4px;
    }
    .dot {
      stroke-width: 1px;
    }
    .pulse {
      animation: pulse 0.9s ease-in-out 4;
    }
    @keyframes pulse {
      50% {
        stroke: var(--accent-color, #ff9800);
        stroke-width: 4px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse {
        animation: none;
      }
    }
    .tip {
      position: absolute;
      transform: translate(12px, -130%);
      pointer-events: none;
      white-space: nowrap;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 0.8rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .tip.flip {
      transform: translate(calc(-100% - 12px), -130%);
    }
    .zoom {
      position: absolute;
      right: 8px;
      bottom: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .zoom button {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
      font-size: 1.05rem;
      line-height: 1;
      cursor: pointer;
    }
  `;
}

if (!customElements.get("meal-planner-world-map")) {
  customElements.define("meal-planner-world-map", MealWorldMap);
}

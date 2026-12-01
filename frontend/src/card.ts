import { html, css, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { HaBaseElement } from "./ha/base-element";
import { sharedStyles } from "./ha/styles";
import { subscribeState } from "./ha/ws";
import type { LovelaceCard, LovelaceCardConfig, UnsubscribeFunc } from "./ha/types";
import {
  EMPTY_STATE,
  dayLabel,
  recipeById,
  weekDates,
  type MealState,
} from "./state";

interface MealCardConfig extends LovelaceCardConfig {
  title?: string;
}

// Dashboard card: the next 7 days' planned meals, compact.
export class MealPlannerCard extends HaBaseElement implements LovelaceCard {
  @state() private _config?: MealCardConfig;
  @state() private _state: MealState = EMPTY_STATE;
  private _unsub?: Promise<UnsubscribeFunc>;

  public setConfig(config: MealCardConfig): void {
    this._config = config;
  }
  public getCardSize(): number {
    return 4;
  }
  public static getStubConfig(): MealCardConfig {
    return { type: "custom:meal-planner-card" };
  }
  public override connectedCallback(): void {
    super.connectedCallback();
    this._maybeSubscribe();
  }
  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    void this._unsub?.then((u) => u());
    this._unsub = undefined;
  }
  protected override willUpdate(c: Map<string, unknown>): void {
    if (c.has("hass")) this._maybeSubscribe();
  }
  private _maybeSubscribe(): void {
    if (!this.hass || this._unsub) return;
    this._unsub = subscribeState<MealState>(this.hass, (s) => (this._state = s));
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const dates = weekDates();
    return html`
      <ha-card>
        <div class="header">${this._config.title ?? "Posiłki w tym tygodniu"}</div>
        <div class="card-content">
          ${dates.map((date) => {
            const entries = this._state.plan
              .filter((e) => e.date === date)
              .sort((a, b) => a.slot.localeCompare(b.slot));
            return html`
              <div class="day">
                <span class="d">${dayLabel(date)}</span>
                <span class="meals">
                  ${entries.length === 0
                    ? html`<span class="muted">—</span>`
                    : entries.map((e) => {
                        const r = recipeById(this._state, e.recipe_id);
                        return html`<span class="meal">${r ? r.title : "?"}</span>`;
                      })}
                </span>
              </div>
            `;
          })}
        </div>
      </ha-card>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      .header {
        padding: 16px 16px 8px;
        font-size: 1.1rem;
        font-weight: 500;
      }
      .card-content {
        padding: 0 16px 12px;
      }
      .day {
        display: flex;
        gap: 10px;
        padding: 6px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .day:last-child {
        border-bottom: none;
      }
      .d {
        width: 96px;
        flex: 0 0 auto;
        color: var(--secondary-text-color);
      }
      .meals {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .meal {
        font-size: 0.9em;
      }
      .meal:not(:last-child)::after {
        content: ",";
      }
    `,
  ];
}

import { LitElement } from "lit";
import { property } from "lit/decorators.js";
import type { HomeAssistant } from "./types";

// Common base for every panel/card in the suite. HA sets `hass` on the element
// and re-sets it on every state change, which drives re-render. Theme colors are
// consumed via CSS custom properties (see ha/styles.ts) — no JS theme wiring
// needed, which is what keeps everything matched to the active HA theme.
export class HaBaseElement extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
}

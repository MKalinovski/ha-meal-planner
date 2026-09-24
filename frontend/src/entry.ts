import { MealPlannerPanel } from "./panel";
import { MealPlannerCard } from "./card";
import {
  PANEL_ELEMENT,
  CARD_ELEMENT,
  CARD_NAME,
  CARD_DESCRIPTION,
} from "./const";

if (!customElements.get(PANEL_ELEMENT)) {
  customElements.define(PANEL_ELEMENT, MealPlannerPanel);
}
if (!customElements.get(CARD_ELEMENT)) {
  customElements.define(CARD_ELEMENT, MealPlannerCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_ELEMENT)) {
  window.customCards.push({
    type: CARD_ELEMENT,
    name: CARD_NAME,
    description: CARD_DESCRIPTION,
    preview: true,
  });
}

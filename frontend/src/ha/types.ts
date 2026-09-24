// Minimal typings for the Home Assistant frontend objects we touch. Kept small
// and dependency-free on purpose — grow this as an integration needs more of the
// `hass` surface. (For the full types you can later add `custom-card-helpers`.)

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown> & { friendly_name?: string };
  last_changed: string;
  last_updated: string;
}

export interface HassUser {
  id: string;
  name: string;
  is_admin: boolean;
}

export type UnsubscribeFunc = () => void;

/** The subset of `hass.connection` we use for live subscriptions. */
export interface HassConnection {
  subscribeMessage<Result = unknown>(
    callback: (message: Result) => void,
    subscribeMessage: Record<string, unknown>,
  ): Promise<UnsubscribeFunc>;
}

/** Just enough of `hass.auth` to authorize a raw `fetch` to an HA HTTP view. */
export interface HassAuth {
  accessToken?: string;
  data?: { access_token?: string };
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  language: string;
  themes: { darkMode: boolean } & Record<string, unknown>;
  user?: HassUser;
  auth?: HassAuth;
  connection: HassConnection;
  /** Send a WebSocket command and await its result. */
  callWS<T = unknown>(msg: Record<string, unknown>): Promise<T>;
  /** Call a service/action. */
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
  localize?: (key: string, ...args: unknown[]) => string;
}

/** Passed by HA to a custom sidebar panel element. */
export interface Route {
  prefix: string;
  path: string;
}

export interface LovelaceCardConfig {
  type: string;
  [key: string]: unknown;
}

/** Contract a Lovelace card element must satisfy. */
export interface LovelaceCard extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: LovelaceCardConfig): void;
  getCardSize?(): number | Promise<number>;
}

declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
    }>;
  }
}

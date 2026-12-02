import type { HomeAssistant, UnsubscribeFunc } from "./types";
import { DOMAIN } from "../const";

// Thin wrapper so panels/cards call the backend as `callBackend(hass, "add_item")`
// instead of repeating the `${DOMAIN}/...` command prefix everywhere. This is the
// frontend half of the WebSocket-API pattern described in docs/conventions.md.
export function callBackend<T = unknown>(
  hass: HomeAssistant,
  command: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  return hass.callWS<T>({ type: `${DOMAIN}/${command}`, ...params });
}

// Subscribe to the backend's live state stream. `onState` fires once immediately
// with the current snapshot, then again on every change (from either spouse).
export function subscribeState<T = unknown>(
  hass: HomeAssistant,
  onState: (state: T) => void,
): Promise<UnsubscribeFunc> {
  return hass.connection.subscribeMessage<{ state: T }>(
    (message) => onState(message.state),
    { type: `${DOMAIN}/subscribe` },
  );
}

// The catalog's status (download, translation progress), pushed on every change.
export function subscribeCatalog<T = unknown>(
  hass: HomeAssistant,
  onStatus: (status: T) => void,
): Promise<UnsubscribeFunc> {
  return hass.connection.subscribeMessage<{ status: T }>(
    (message) => onStatus(message.status),
    { type: `${DOMAIN}/catalog_subscribe` },
  );
}

// Photos are served by an auth-required view, which a plain `<img src>` can't
// authenticate against. Trade the stored paths for signed, time-limited URLs.
export async function signMedia(
  hass: HomeAssistant,
  paths: string[],
): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const res = await callBackend<{ urls: Record<string, string> }>(hass, "sign_media", { paths });
  return res.urls;
}

// Upload one photo to the integration's HTTP view and get back the path to
// store on the recipe. `fetch` doesn't carry HA's WebSocket auth, so pass the
// access token explicitly — the same thing HA's own frontend does for uploads.
export async function uploadPhoto(hass: HomeAssistant, file: File): Promise<string> {
  const token = hass.auth?.accessToken ?? hass.auth?.data?.access_token;
  const body = new FormData();
  body.append("file", file);

  const res = await fetch(`/api/${DOMAIN}/upload`, {
    method: "POST",
    body,
    headers: token ? { authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    throw new Error((await res.text()) || `upload failed (${res.status})`);
  }
  const { path } = (await res.json()) as { path: string };
  return path;
}

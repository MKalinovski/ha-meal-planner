// Country display helpers. The codes come from the generated countries.ts; the
// Polish names come from the browser (Intl.DisplayNames), so no name table
// ships in the bundle.

import { COUNTRY_CODES } from "./countries";

const NAMES: Intl.DisplayNames | undefined = (() => {
  try {
    return new Intl.DisplayNames(["pl"], { type: "region" });
  } catch {
    return undefined;
  }
})();

/** "PL" -> "Polska"; the code itself if the browser doesn't know it. */
export function countryName(code: string): string {
  if (!code) return "";
  try {
    return NAMES?.of(code) ?? code;
  } catch {
    return code;
  }
}

/** "PL" -> 🇵🇱 (regional-indicator pair). Windows shows the two letters instead. */
export function countryFlag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** "🇵🇱 Polska", or "" for no country. */
export function countryLabel(code: string | undefined): string {
  return code ? `${countryFlag(code)} ${countryName(code)}` : "";
}

let options: { code: string; name: string }[] | undefined;

/** Every country, sorted by its Polish name — for the country picker. */
export function countryOptions(): { code: string; name: string }[] {
  options ??= COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) =>
    a.name.localeCompare(b.name, "pl"),
  );
  return options;
}

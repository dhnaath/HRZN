import { ownsRoute, ownsWorkspace, ownsWorkModule, routeOwner, productOrigin, nativeDestination } from "../../../../packages/product-boundaries/index.mjs";

export const PRODUCT = import.meta.env.MODE === "mrdn" ? "mrdn" : "hrzn";
export const IS_MRDN = PRODUCT === "mrdn";
export const PRODUCT_NAME = IS_MRDN ? "MRDN" : "HRZN";
export const ownsProductRoute = (route: string) => ownsRoute(PRODUCT, route);
export const ownsProductWorkspace = (id: string) => ownsWorkspace(PRODUCT, id);
export const ownsProductWorkModule = (id: string) => ownsWorkModule(PRODUCT, id);
export const HRZN_ORIGIN = productOrigin(import.meta.env.VITE_HRZN_ORIGIN, "http://localhost:3000");
export const MRDN_ORIGIN = productOrigin(import.meta.env.VITE_MRDN_ORIGIN, "http://localhost:4173");
export const MRDN_SUITE_ORIGIN = productOrigin(import.meta.env.VITE_MRDN_SUITE_ORIGIN, "http://localhost:3001");
// A hosted MRDN includes the native workspace under /studio/; local dev retains its original root.
export const MRDN_NATIVE_URL = MRDN_ORIGIN + (import.meta.env.VITE_MRDN_NATIVE_PATH === "/studio/" ? "/studio/" : "/");
export function switchDestination(route: string) {
  // Preserve only route selection; never forward arbitrary query parameters or credentials.
  const native = nativeDestination(PRODUCT, route);
  if (native !== null) return MRDN_NATIVE_URL + "#" + native;
  const parsed = new URL(route, "https://local.invalid");
  const origin = routeOwner(route) === "mrdn" ? MRDN_SUITE_ORIGIN : HRZN_ORIGIN;
  const safe = new URL(parsed.pathname.replace(/^\/\/+/, "/"), origin);
  if (safe.origin !== origin) return origin;
  for (const key of ["module", "tab", "app"]) {
    const value = parsed.searchParams.get(key);
    if (value && /^[a-zA-Z0-9_-]{1,120}$/.test(value)) safe.searchParams.set(key, value);
  }
  return safe.href;
}

/** Split mixed work rules BEFORE consolidation. This retains household emergency
 * planning instead of accidentally merging it into corporate risk. */
export function productWorkRules<T extends { sources: readonly string[]; title?: string; desc?: string }>(rules: readonly T[]): T[] {
  return rules.map(rule => ({
    ...rule,
    sources: rule.sources.filter(ownsProductWorkModule),
    ...(rule.sources.includes("fam-emergency-prep") ? IS_MRDN ? {title: "Emergency Preparedness", desc: "Kesiapsiagaan keluarga, rencana darurat, dan mitigasi bencana."} : {desc: "Mitigasi risiko organisasi, register risiko, penilaian dampak, dan rencana kendali."} : {})
  })).filter(rule => rule.sources.length > 1);
}

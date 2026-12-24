/**
 * Lightweight route ID validators for Syariah routes (`/syariah/akad` & `/syariah/terlarang`).
 * Kept separate from the large standalone UI view modules so route guards do not pull
 * thousands of lines of Syariah UI data into the main entry chunk.
 */

export type AkadType =
  | "tabarru"
  | "mudharabah"
  | "wakalah"
  | "wadiah"
  | "musyarakah"
  | "murabahah"
  | "tamin"
  | "takaful"
  | "tadhamun"
  | "ijarah"
  | "qardh"
  | "hibah"
  | "wakaf"
  | "salam"
  | "istishna";

const VALID_AKAD_IDS: ReadonlySet<string> = new Set<AkadType>([
  "tabarru",
  "mudharabah",
  "wakalah",
  "wadiah",
  "musyarakah",
  "murabahah",
  "tamin",
  "takaful",
  "tadhamun",
  "ijarah",
  "qardh",
  "hibah",
  "wakaf",
  "salam",
  "istishna",
]);

export function resolveAkadId(raw?: string | null): AkadType | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return VALID_AKAD_IDS.has(key) ? (key as AkadType) : null;
}

export type ProhibitedType = "riba" | "gharar" | "maysir";

const PROHIBITED_ALIASES: Readonly<Record<string, ProhibitedType>> = Object.freeze({
  riba: "riba",
  cleansing: "riba",
  fatwa: "riba",
  gharar: "gharar",
  aaoifi: "gharar",
  maysir: "maysir",
});

export function resolveProhibitedId(raw?: string | null): ProhibitedType | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return PROHIBITED_ALIASES[key] ?? null;
}

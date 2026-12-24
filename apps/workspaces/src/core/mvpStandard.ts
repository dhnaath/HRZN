/**
 * Standar MVP v1.0 — Single Source of Truth untuk klasifikasi kelayakan MVP
 * seluruh fitur dan modul yang aktif di aplikasi.
 *
 * Seluruh rute di `MVP_BASE_PATHS` dan `MVP_EXACT_ROUTES` telah diaudit langsung
 * terhadap implementasi sumber di `src/features/` dan `src/router.tsx`.
 * Pill bar yang BELUM lolos standar MVP ditampilkan dengan gaya hitam pekat (inverted black)
 * agar mudah dibedakan dari fitur MVP yang tampil sebagai pill netral reguler.
 * Seluruh pill tetap aktif dan dapat diklik menuju rute aslinya.
 */

export type MvpCriterionId =
  | "routable"
  | "dedicated_domain"
  | "persistent_state"
  | "interactive_flow"
  | "self_contained_ux";

export interface MvpCriterion {
  readonly id: MvpCriterionId;
  readonly code: string;
  readonly title: string;
  readonly requirement: string;
  readonly verificationRule: string;
}

export type FeatureMaturityTier =
  | "mvp"
  | "template_suite"
  | "framework_viewer"
  | "reference_guide"
  | "calculator_utility"
  | "memory_matrix"
  | "portal_readonly";

export const MVP_STANDARD_VERSION = "1.0.0";

export const MVP_STANDARD_CRITERIA: readonly MvpCriterion[] = Object.freeze([
  {
    id: "routable",
    code: "M1",
    title: "Rute Aktif & Terverifikasi",
    requirement:
      "Terdaftar aktif di router utama, dapat diakses langsung, dan tidak mengarah ke halaman kosong atau placeholder 'Belum Tersedia'.",
    verificationRule: "Ada handler rute valid di src/router.tsx dan bukan redirect kosong.",
  },
  {
    id: "dedicated_domain",
    code: "M2",
    title: "Arsitektur Domain Khusus",
    requirement:
      "Dibangun sebagai aplikasi khusus sesuai domainnya (store/komponen/state tersendiri), bukan tab generik berbasis TemplatePrimitives.",
    verificationRule: "Tidak bergantung pada pembungkus generik TemplatePrimitives (T01–T30).",
  },
  {
    id: "persistent_state",
    code: "M3",
    title: "Persistensi State Nyata",
    requirement:
      "Perubahan data pengguna bertahan lintas muat ulang halaman melalui penyimpanan persisten nyata (rawStorage, Zustand persist, localStorage, atau context persisten).",
    verificationRule: "Menggunakan storage persisten teruji, bukan sekadar useState memori atau data acak demo.",
  },
  {
    id: "interactive_flow",
    code: "M4",
    title: "Alur Kerja Interaktif Penuh",
    requirement:
      "Menyediakan alur inti yang dapat dijalankan pengguna dari awal sampai selesai: CRUD, manajemen status, pencatatan log, filter/pencarian, atau mesin interaktif (timer/tracker).",
    verificationRule: "Memiliki aksi mutasi nyata dan bukan tampilan baca-saja/ensiklopedia statis.",
  },
  {
    id: "self_contained_ux",
    code: "M5",
    title: "Kemandirian UX & Kesiapan Pakai",
    requirement:
      "Bekerja rapi dari kondisi kosong (empty state) maupun berisi data pengguna, tanpa tautan mati, serta siap dipakai sebagai produk utama.",
    verificationRule: "Terintegrasi AppShell/workspace yang utuh dan tidak memuat blocker mock.",
  },
]);

export const MVP_TIER_LABELS: Readonly<Record<FeatureMaturityTier, string>> = Object.freeze({
  mvp: "MVP Terverifikasi (Pill Reguler)",
  template_suite: "Sub-Tab Suite Template — Belum MVP (Pill Hitam)",
  framework_viewer: "Viewer Framework Bersama — Belum MVP (Pill Hitam)",
  reference_guide: "Panduan & Kurikulum Statis — Belum MVP (Pill Hitam)",
  calculator_utility: "Kalkulator / Dasbor Tanpa CRUD — Belum MVP (Pill Hitam)",
  memory_matrix: "Matriks Memori Non-Persisten — Belum MVP (Pill Hitam)",
  portal_readonly: "Portal / Ringkasan Baca-Saja — Belum MVP (Pill Hitam)",
});

/**
 * Rute dasar (pathname tanpa query string) yang lolos penuh 5 kriteria Standar MVP v1.0.
 * Sub-route dengan query tab/view pada base path yang sama (mis. /health?tab=sleep,
 * /proyek?view=portfolio, /recipes?tab=pantry) ikut terhitung MVP karena dijalankan
 * oleh aplikasi domain persisten yang sama.
 */
export const MVP_BASE_PATHS: ReadonlySet<string> = new Set([
  // 1. Productivity & Work Execution (Standalone Dedicated Apps)
  "/task-manager",
  "/proyek",
  "/kanban",
  "/eisenhower",
  "/timeline",
  "/calendar",
  "/kalender",
  "/planner",
  "/pomodoro",
  "/countdown",
  "/goal-manager",
  "/milestone-manager",
  "/deliverable-manager",
  "/workflow-manager",
  "/approval-manager",
  "/meeting-manager",
  "/reminder-manager",
  "/schedule-manager",
  "/resource-manager",
  "/template-manager",
  "/time-tracker",
  "/habit-tracker",
  "/notification-center",
  "/search-manager",
  "/statistics",

  // 2. Business, Operations, Governance & Collaboration
  "/collaboration",
  "/database",
  "/documents",
  "/forms",
  "/asset-manager",
  "/expense-tracker",
  "/subscription-manager",
  "/people-manager",
  "/interaction-manager",
  "/katalog-produk",
  "/kredit",
  "/catatan",
  "/decision-log",

  // 3. Knowledge, Research & Creative Studio
  "/research-manager",
  "/knowledge-base",
  "/wiki",
  "/notes",
  "/bookmarks",
  "/web-clipper",
  "/ideas",
  "/design",
  "/writing",
  "/movies",
  "/music",
  "/podcasts",
  "/photography",
  "/games",
  "/code",
  "/courses",
  "/exams",
  "/flashcards",
  "/languages",
  "/reading",

  // 4. Domain Records & Essentials MVP Apps
  "/records/innovations-hub",
  "/records/vault",
  "/vault",
  "/records/documents",
  "/records/subscriptions",
  "/records/budget",
  "/records/insurance",

  // 5. Personal Life, Finance & Home Dedicated Domain Views & Suites
  "/contacts",
  "/health",
  "/journal",
  "/passwords",
  "/workouts",
  "/recipes",
  "/shopping",
  "/trips",
  "/kalkulator",
  "/personal/life-planner",
  "/personal/finance-os",
  "/personal/simple-finance",
  "/personal/budget-tracker",
  "/personal/weight-tracker",
  "/personal/doctor-consultation",
  "/personal/household-tracker",
  "/trunk",
  "/personal/wishlist",
  "/personal/grocery-list",
  "/personal/movie-tracker",
  "/personal/recipe-book",
  "/personal/certificate-tracker",
  "/personal/travel-backpack",
  "/pouch",
  "/personal/notes",
  "/personal/journal",
  "/personal/habits",
  "/personal/contacts",
  "/personal/subscriptions",
  "/personal/assets",

  // 6. Strategy & Wealth Spectrum Dedicated Persistent Apps
  "/tows",
  "/surety",
  "/flow",
  "/build",
  "/grow",
  "/legacy",

  // 7. Society Stage & Mutual Dedicated Persistent Apps
  "/development",
  "/improvement",
  "/reliance",
  "/sufficient",
  "/interact",
  "/interdependence",
  "/interest",
  "/intersect",
  "/insider",
  "/outward",
]);

/**
 * Rute spesifik dengan query string yang lolos penuh 5 kriteria Standar MVP v1.0
 * (dipakai untuk aplikasi standalone yang berbagi base path `/lainnya`).
 */
export const MVP_EXACT_ROUTES: ReadonlySet<string> = new Set([
  "/lainnya?app=retro",
  "/lainnya?app=ticket-desk",
  "/lainnya?app=incident-log",
  "/lainnya?app=meeting-resolutions",
  "/lainnya?app=minutes",
]);

const NON_MVP_MEMORY_MATRICES = new Set([
  "/swot",
  "/asset",
  "/earning",
  "/liability",
  "/expense",
  "/financial-health",
]);

const NON_MVP_CALCULATORS = new Set([
  "/valuasi",
  "/pajak",
  "/investasi",
  "/zakat",
  "/syariah/akad",
  "/syariah/terlarang",
  "/100-komoditas",
  "/10-indeks",
  "/physical-commodities",
  "/water",
]);

const NON_MVP_REFERENCE_GUIDES = new Set([
  "/incoterms",
  "/kurasi",
]);

const NON_MVP_PORTALS = new Set([
  "/home",
  "/partner",
  "/portal",
  "/portal/pesan",
  "/klien",
  "/client-hub",
  "/lainnya",
]);

const FRAMEWORK_VIEWER_PREFIXES = [
  "/framework/",
  "/bcg",
  "/porter",
  "/pestel",
  "/vrio",
  "/value-chain",
  "/ge-mckinsey",
  "/ansoff",
  "/blue-ocean",
  "/value-disciplines",
  "/bmc",
  "/lean-canvas",
  "/value-proposition-canvas",
  "/empathy-map",
  "/stp",
  "/marketing-mix",
  "/customer-journey-map",
  "/kano-model",
  "/product-life-cycle",
];

function normalizeRouteTarget(rawTo?: string | null): {
  full: string;
  pathname: string;
  appParam: string | null;
  hasModuleParam: boolean;
} {
  if (!rawTo) {
    return { full: "", pathname: "", appParam: null, hasModuleParam: false };
  }
  const trimmed = rawTo.trim();
  const [rawPath, rawSearch] = trimmed.split("?");
  const cleanedPath = rawPath.length > 1 && rawPath.endsWith("/")
    ? rawPath.slice(0, -1)
    : rawPath;
  const pathname = cleanedPath.toLowerCase();
  if (!rawSearch) {
    return { full: pathname, pathname, appParam: null, hasModuleParam: false };
  }
  const params = new URLSearchParams(rawSearch);
  const appParam = params.get("app")?.trim().toLowerCase() ?? null;
  const hasModuleParam = params.has("module");
  const normalizedFull = `${pathname}?${params.toString().toLowerCase()}`;
  return { full: normalizedFull, pathname, appParam, hasModuleParam };
}

/**
 * Mengembalikan `true` jika sebuah target rute (`to`) memenuhi Standar MVP v1.0.
 */
export function isMvpRoute(rawTo?: string | null): boolean {
  const { pathname, appParam, hasModuleParam } = normalizeRouteTarget(rawTo);
  if (!pathname) return false;

  // Sub-tab suite berbasis TemplatePrimitives tidak diklasifikasikan sebagai MVP mandiri
  if (hasModuleParam) return false;

  // Cek base path dedicated MVP
  if (MVP_BASE_PATHS.has(pathname)) {
    return true;
  }

  // Cek standalone app di bawah /lainnya?app=...
  if (pathname === "/lainnya" && appParam) {
    return MVP_EXACT_ROUTES.has(`${pathname}?app=${appParam}`);
  }

  return false;
}

/**
 * Mengklasifikasikan tingkat kematangan sebuah rute sesuai Standar MVP v1.0.
 */
export function classifyFeatureMaturity(rawTo?: string | null): FeatureMaturityTier {
  if (isMvpRoute(rawTo)) return "mvp";

  const { pathname, hasModuleParam } = normalizeRouteTarget(rawTo);
  if (hasModuleParam) return "template_suite";
  if (NON_MVP_MEMORY_MATRICES.has(pathname)) return "memory_matrix";
  if (NON_MVP_CALCULATORS.has(pathname)) return "calculator_utility";
  if (NON_MVP_REFERENCE_GUIDES.has(pathname) || pathname.startsWith("/kurasi/")) {
    return "reference_guide";
  }
  if (FRAMEWORK_VIEWER_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix))) {
    return "framework_viewer";
  }
  if (NON_MVP_PORTALS.has(pathname)) return "portal_readonly";
  return "template_suite";
}

/**
 * Kelas Tailwind standar untuk pill bar fitur di kartu Launcher & Modul.
 * - MVP: Pill netral abu-abu lembut seperti tampilan utama reguler.
 * - Belum MVP: Hitam pekat di mode terang (`bg-black text-white`), inverted putih di mode gelap (`dark:bg-foreground dark:text-background`).
 */
export const DEFAULT_FEATURE_PILL_CLASS =
  "w-auto max-w-full inline-flex items-center justify-center px-[6px] py-[6px] rounded-full bg-muted/60 hover:bg-primary/10 hover:text-primary text-[11px] font-medium text-foreground transition-all cursor-pointer border border-border/40 hover:border-primary/30 group/chip text-center";

export const NON_MVP_FEATURE_PILL_CLASS =
  "w-auto max-w-full inline-flex items-center justify-center px-[6px] py-[6px] rounded-full bg-black text-white border border-black hover:bg-neutral-800 hover:border-neutral-800 dark:bg-foreground dark:text-background dark:border-foreground dark:hover:opacity-85 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs group/chip text-center";

export function getFeaturePillClassName(to?: string | null): string {
  return isMvpRoute(to) ? DEFAULT_FEATURE_PILL_CLASS : NON_MVP_FEATURE_PILL_CLASS;
}

export function getFeaturePillTitle(
  label: string,
  desc?: string,
  to?: string | null,
): string {
  const base = desc || label;
  return isMvpRoute(to) ? base : `${base} · Belum MVP`;
}

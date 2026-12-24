# Structural Refactor Progress & Handoff Guide

Dokumen ini mencatat seluruh perbaikan struktural **Phase 1–4** yang sudah selesai dikerjakan, perbandingan metrik dari baseline hingga kondisi akhir, serta catatan pemeliharaan jangka panjang yang bersifat opsional.

---

## 1. Ringkasan Capaian Keseluruhan (Baseline → Phase 1 → Phase 2 → Phase 3 → Phase 4)

| Area / Metrik | Baseline Awal | Setelah Phase 1 | Setelah Phase 2 | Setelah Phase 3 | Setelah Phase 4 | Total Dampak |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Beban JS awal (initial app entry)** | `4.9 MB` (`index` 708 KB + `appLookup` 4.2 MB) | `1.9 MB` (`index` 704 KB + `appLookup` 1.2 MB) | `1.5 MB` (`index.js` tunggal) | `762 KB` (`index` 512 KB + `appLookup` 250 KB) | **`762 KB`** (`index` 512 KB + `appLookup` 250 KB) | **-84.5% (-4.1 MB)** |
| **Vendor Icons (`vendor-icons-*.js`)** | `1.1 MB` | `1.1 MB` | `1.1 MB` | `1.1 MB` | **`178 KB`** | **-84.2% (-~950 KB)** |
| **Initial CSS (`dist/assets/index-*.css`)** | `~996 KB` | `~996 KB` | `996 KB` | `972 KB` | **`561 KB`** (`412 KB` flag CSS lazy) | **-43.7% (-435 KB)** |
| **Chunk `NonWhiteAppRenderer`** | `2.7 MB` | `2.7 MB` | `36 KB` | `36 KB` | **`36 KB`** | **-98.7%** |
| **Chunk `PersonalSuiteViews`** | `995 KB` | `995 KB` | `102 KB` | `102 KB` | **`102 KB`** | **-89.7%** |
| **Chunk `LainnyaWorkspace`** | `416 KB` | `416 KB` | `25 KB` | `25 KB` | **`25 KB`** | **-94.0%** |
| **Chunk terbesar di `dist/assets/`** | `4.2 MB` (`appLookup`) | `2.7 MB` (`NonWhiteAppRenderer`) | `1.5 MB` (`index`) | `1.1 MB` (`vendor-icons`) | **`609 KB`** (`vendor-react`) | **0 chunk > 610 KB** |
| **Media tak terpakai (`public/`)** | `4.5 MB` (100 PNG screenshot lama) | `21 KB` | `21 KB` | `21 KB` | **`21 KB`** | **-99.5%** |
| **Entry HTML (`index.html`)** | `944 baris` (`56.3 KB`) | `89 baris` (`3.1 KB`) | `89 baris` (`3.1 KB`) | `89 baris` (`3.1 KB`) | **`89 baris` (`3.1 KB`)** | **-94.5%** |
| **Shell Override CSS (`shell-overrides.css`)** | Inline di `index.html` (`854 baris` / `48.4 KB`) | `854 baris` (`48.4 KB`) | `854 baris` (`48.4 KB`) | `484 baris` (`23.6 KB`) | **`484 baris` (`23.6 KB`)** | **-51.3% ukuran** |
| **Panggilan langsung `localStorage.getItem/setItem/removeItem`** | 63+ file di `src/app`, `src/hooks`, `src/features` | 59 file di `src/features` | **0 file** (100% via `@/core/rawStorage`) | **0 file** | **0 file** | **100% terstandarisasi** |
| **Verifikasi Build, Lint & Unit Test** | — | Lulus | Lulus | Lulus | `vite build` sukses, `tsc --noEmit` **0 error**, `npm test` **30/30 lulus** | **Nol regresi** |

---

## 2. Pekerjaan Selesai — Phase 1
1. **Pembersihan aset publik tak terpakai**: Menghapus `public/assets/aistudio/` (100 PNG, `4.5 MB`) setelah memverifikasi 0 referensi runtime.
2. **Code-splitting 51 sub-aplikasi Suite** di 8 halaman workspace (`PersonalLifePage`, `PublicRelationsPolicyAffairsPage`, `FamilyRecordsHouseholdPage`, `ContactDirectoryNetworksPage`, `IslamicPrinciplesShariaValuesPage`, `WorkProductivityPage`, `ResearchFrameworksPage`, `FinancialWealthSection`) menggunakan `lazyNamed` dari `@/core/lazyRoute`.
3. **Ekstraksi inline CSS `index.html`**: Memindahkan `<style id="sidebar-tabs-style">` (854 baris, `48.4 KB`) ke `src/styles/shell-overrides.css` dan mengimpornya di `src/main.tsx` tepat setelah `src/index.css`.
4. **Migrasi storage core/shell/hook**: Memigrasikan `useCardIconColor.ts`, `ShellRightDrawer.tsx`, `shell-header.tsx`, dan `account-settings.tsx` ke `@/core/rawStorage`.

---

## 3. Pekerjaan Selesai — Phase 2

### A. Code-Splitting 84+ Sub-Aplikasi & View pada 3 Chunk Raksasa
- **`src/features/nonWhiteApps/NonWhiteAppRenderer.tsx` (`2.7 MB` → `36 KB`)**:
  - Mengubah seluruh ~60 import statis menjadi `lazyNamed` / `lazyDefault`.
  - Mengekstrak `src/features/syariah/components/ShariaAkadRouteView.tsx` dan `src/features/syariah/components/ShariaTerlarangRouteView.tsx` agar file besar `AkadStandaloneViews.tsx` dan `ProhibitedStandaloneViews.tsx` terpisah ke chunk lazy sendiri.
  - Mengubah peta view `SocietyView` dan `WorkspaceModuleView` dari instansiasi JSX eager menjadi referensi komponen (`Component: ...`).
- **`src/features/personal-life/PersonalSuiteViews.tsx` (`995 KB` → `102 KB`)**:
  - Mengubah seluruh 19 Personal Suite view menjadi `lazyNamed`.
- **`src/features/standalone/StandaloneAppView.tsx` (`416 KB` → `25 KB` pada `LainnyaWorkspace`)**:
  - Mengubah 5 standalone app menjadi `lazyNamed`.

### B. Pemisahan Katalog Metadata Workspace dari Komponen Halaman JSX
- Mengekstrak 5 file katalog data murni (dengan re-export penuh di file aslinya agar 100% kompatibel):
  1. `src/features/creative-workspace/creativeWorkspace.catalog.ts`
  2. `src/features/phase-side/phaseSide.catalog.ts`
  3. `src/features/launcher/financialWealth.catalog.ts`
  4. `src/features/launcher/wealthStages.catalog.ts`
  5. `src/features/launcher/mbaTools.catalog.ts`
- Memutus seluruh import `.tsx` halaman workspace dari `src/config/workspacePages.ts`, `src/app/shell/appModesData.ts`, `src/app/InfoModal.tsx`, dan `src/features/launcher/WealthSpectrumPillView.tsx`.
- Mengubah seluruh 11 halaman workspace + `ValueTreatedSection` di `src/routes/LauncherPage.tsx` dan 10 halaman workspace di `src/features/launcher/ModeSectionView.tsx` menjadi `lazyNamed`.

### C. Migrasi Penuh `localStorage` di `src/features/` ke `@/core/rawStorage`
- Memigrasikan seluruh **59 file fitur** ke `getRaw` / `setRaw` / `removeRaw` dari `@/core/rawStorage`.
- Memverifikasi **0 pemanggilan langsung** `localStorage.(getItem|setItem|removeItem)` tersisa di seluruh `src/app/`, `src/hooks/`, `src/components/`, `src/utils/`, dan `src/features/`.

---

## 4. Pekerjaan Selesai — Phase 3

### A. Pemisahan Katalog Ringan MBA Framework dari Ensiklopedia Teori Lengkap
- Membuat **`src/core/frameworkCatalog.ts`** yang hanya memuat metadata katalog ringan (`MBA_PILLARS`, `CATEGORIES`, `slugify`, `SLUG_TO_FRAMEWORK_NAME`, `CATEGORY_TO_PILLAR`, `getPillarByCategory`, serta deskripsi 1 kalimat `FRAMEWORK_DESCRIPTIONS` + `getFrameworkDescription`).
- Mengarahkan `src/config/nav.ts`, `src/core/taxonomy.ts`, `src/app/CommandPalette.tsx`, `src/routes/LazyParamRouteViews.tsx`, `src/features/launcher/Tools100Section.tsx`, dan `src/features/launcher/mbaTools.catalog.ts` ke `@/core/frameworkCatalog`.
- Mempertahankan re-export di `src/frameworkData.ts` sehingga seluruh ensiklopedia teori lengkap (~230 KB sumber / `241 KB` chunk `framework-view`) kini **100% lazy-loaded** hanya ketika pengguna membuka halaman detail framework.

### B. Lazy-Loading Overlay, Modal Global & Panel Samping di `AppShell`
- Mengubah seluruh **7 modal global** di `src/app/app-shell.tsx` (`CommandPalette`, `QuickCaptureModal`, `ShortcutModal`, `TerminalModal`, `RecentModal`, `TaskbarModal`, `InfoModal`) menjadi `React.lazy` yang baru di-mount saat dibuka (termasuk `InfoModal` yang membawa `templateRegistry.ts` 70 KB & `wealthStages.catalog.ts` 48 KB). Seluruh shortcut global (`Cmd+K`, `+`, `Esc`) tetap aktif di `AppShellInner`.
- Mengubah **`ShellRightDrawer`** (`28 KB`), **`TopPanelControlHub`** (`24 KB`), dan **`SidebarPillarsMenu`** (`57 KB` di `ShellLeftSidebar.tsx`) menjadi `React.lazy` dengan latch state agar animasi buka/tutup tetap halus tanpa membebani initial load.
- Hasilnya, beban JS awal turun dari **`1.5 MB` → `762 KB`** (`index.js` **`512 KB`** + `appLookup` **`250 KB`**), melampaui target `< 1 MB`.

### C. Pembersihan & Deduplikasi `src/styles/shell-overrides.css`
- Menghapus blok CSS mati `#top-panel-container` yang masih mengacu pada struktur DOM lama di dalam `<header>` (tidak cocok dengan elemen mana pun setelah migrasi Reveal panel).
- Menghapus blok duplikat exact (Header Pill Container), aturan `.dark` yang mengulang nilai identik dengan aturan universal ber-spesifisitas tinggi, serta merampingkan rantai selektor berulang menggunakan `:is(...)`.
- Ukuran berkurang dari **`854 baris` (`48.4 KB`) → `484 baris` (`23.6 KB`)** (`-51.3%`) tanpa mengubah tampilan light/dark, sidebar, header pill, maupun jarak 30px launcher.

---

## 5. Pekerjaan Selesai — Phase 4 (Tree-Shaking Ikon & Pemisahan Flag CSS)

1. **Hapus wildcard import Lucide (`vendor-icons`: `1.1 MB` → `178 KB`)**:
   - Mengganti `import * as LucideIcons from "lucide-react"` di `src/features/workspace-records/components/Icon.tsx` dengan peta eksplisit 19 ikon yang benar-benar dipakai oleh 5 aplikasi Personal Essentials + `EmptyState.tsx`. Tree-shaking Vite langsung memangkas **~950 KB** ikon yang tidak pernah dipakai.
2. **Pindahkan CSS `flag-icons` ke chunk lazy (`index.css`: `972 KB` → `561 KB`)**:
   - Memindahkan `import 'flag-icons/css/flag-icons.min.css'` dari `src/main.tsx` ke `src/app/shell/TopPanelControlHub.tsx` (satu-satunya komponen yang merender kelas `.fi-*`), sehingga **`412 KB`** CSS bendera SVG kini dimuat on-demand hanya saat panel pengaturan atas dibuka.
3. **Hapus 2 file contoh tak terpakai**:
   - Menghapus `src/core/permissions.examples.ts` dan `src/core/rawStorage.examples.ts` (0 referensi runtime).

---

## 6. Catatan Pemeliharaan Jangka Panjang (Opsional)

Dekomposisi file fitur monolitik (>1.700 baris) sebaiknya dilakukan secara bertahap **hanya saat ada pengembangan fitur di modul terkait**:
- `src/features/personal-life-modules/PersonalFinanceSuiteApp.tsx` (2.517 baris)
- `src/features/syariah/components/AkadStandaloneViews.tsx` (2.499 baris)
- `src/features/family-household-modules/HouseholdPropertyFinanceApp.tsx` (2.211 baris)
- `src/features/personal-life-modules/PersonalLifestyleApp.tsx` (2.104 baris)
- `src/features/public-affairs-modules/PolicyGovernanceSuiteApp.tsx` (1.943 baris)
- `src/features/public-affairs-modules/MediaInstitutionalSuiteApp.tsx` (1.913 baris)
- `src/features/personal-life-modules/LearningSkillsApp.tsx` (1.894 baris)
- `src/features/project-manager/ProjectManagerApp.tsx` (1.813 baris)
- `src/features/launcher/ModeSectionView.tsx` (1.789 baris)
- `src/features/family-household-modules/FamilyCoordinationHubApp.tsx` (1.768 baris)
- `src/features/financial-wealth-modules/WealthSuretySuiteApp.tsx` (1.766 baris)

---

## 7. Checklist Verifikasi Standar
1. `npm run lint` (`tsc --noEmit`) — harus 0 error.
2. `npm run build` — pantau `ls -lhS dist/assets/ | head -n 15`.
3. `npm test` — pastikan seluruh suite Vitest lulus (saat ini: 4 file, 30/30 test lulus).

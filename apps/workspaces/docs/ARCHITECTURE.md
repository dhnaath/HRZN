# Arsitektur DNA Consulting SaaS (`dna-consulting-saas`)

Dokumen ini menjadi referensi utama peta arsitektur frontend, isolasi area peran, matriks hak akses, tata kelola penyimpanan lokal (`localStorage`), strategi pemisahan bundle (code splitting), serta daftar prasyarat keamanan sebelum memasuki produksi multi-tenant.

---

## 1. Peta 3 Area & Rute Kanonik

Sumber kebenaran definisi area berada di `src/core/areas.ts` dan evaluasi izin rute berada di `src/core/routeAccess.ts`.

| Area | Prefix Path | Rute Beranda Kanonik | Peran yang Diizinkan | Tujuan Utama |
| :--- | :--- | :--- | :--- | :--- |
| `hub` | `/hub` (serta seluruh rute utama berakar di `/`) | `/` | `konsultan` | Ruang kerja internal konsultan: launcher utama, CRM klien, manajemen proyek, keuangan, valuasi, matriks strategi, dan 100 Tools Mini MBA. |
| `partner` | `/partner` | `/partner` | `mitra` | Ruang kolaborasi konsultan rekanan / spesialis eksternal pada proyek yang ditugaskan (`session.projectIds`). |
| `portal` | `/portal` | `/portal` | `klien` | Portal pemantauan proyek, dokumen bersama, pesan (`/portal/pesan`), dan persetujuan deliverable milik perusahaan klien (`session.clientId`). |

### Perilaku Guard Rute (`rootRoute.beforeLoad` di `src/router.tsx`)
- **Fail-Closed**: Jika sesi `null` atau tidak lengkap (`userId` / `workspaceId` kosong atau peran tidak dikenali), pengguna diarahkan ke `/akses-ditolak`.
- **Segregasi Area**:
  - `konsultan` yang mengakses `/partner*` atau `/portal*` dialihkan ke `/`.
  - `mitra` yang mengakses rute di luar `/partner*` dialihkan ke `/partner`.
  - `klien` yang mengakses rute di luar `/portal*` dialihkan ke `/portal`.
- **Pencocokan Segmen Ketat**: `/partnerx` dan `/portalx` tetap diperlakukan sebagai area `hub` (bukan false-positive `partner`/`portal`).

---

## 2. Matriks Hak Akses (`src/core/permissions.ts`)

Satu-satunya sumber kebenaran RBAC berada di `MATRIX`, dievaluasi melalui `can(session, action, resource, target?)` dan `scopeFor(session, resource)`.

| Resource | `konsultan` | `mitra` (terbatas `projectIds`) | `klien` (terbatas `clientId`) |
| :--- | :--- | :--- | :--- |
| `client` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `project` | `read`, `write`, `delete`, `share`, `approve` | `read` | `read` |
| `task` | `read`, `write`, `delete`, `share`, `approve` | `read`, `write` | — |
| `deliverable` | `read`, `write`, `delete`, `share`, `approve` | `read`, `write` | `read`, `approve` |
| `document` | `read`, `write`, `delete`, `share`, `approve` | — | `read` |
| `note` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `approval` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `meeting` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `finance` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `settings` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `collaboration` | `read`, `write`, `delete`, `share`, `approve` | — | — |
| `personal_tools` | `read`, `write`, `delete`, `share`, `approve` | — | — |

### Kontrak Isolasi & Jembatan Peran Kolaborasi
- **Isolasi Workspace**: Seluruh operasi repository wajib memanggil `can()` dengan `RepositoryPermissionTarget` (`target.workspaceId` wajib terisi). Ketidakcocokan `workspaceId` langsung ditolak (`ForbiddenError`).
- **Jembatan `COLLABORATION_ROLE_MAP`**:
  - `konsultan` ↔ `role-admin` (*Workspace Administrator*, mencakup `role-finance`)
  - `mitra` ↔ `role-editor` (*Standard Editor*)
  - `klien` ↔ `role-viewer` (*Read-Only Stakeholder*)

---

## 3. Arsitektur Penyimpanan & Strategi Migrasi `localStorage`

### Prinsip Inti
Seluruh penyimpanan baru menggunakan format ber-namespace `${workspaceId}:${logicalKey}` (default: `ws-main:*`) yang dikelola oleh modul inti berikut:

| Modul Inti | Tanggung Jawab |
| :--- | :--- |
| `src/core/storage.ts` | Primitif aman (`getSafeLocalStorage`, `buildStorageKey`, `getItem`, `setItem`, `removeItem`, `keys`, `readWorkspaceOrLegacy`, `getUnifiedLanguage`), peta `LEGACY_KEY_MAP`, `LEGACY_DYNAMIC_PREFIX_MAP`, `ADOPTED_TARGETS`, serta `reconcileBulkSnapshots()`. |
| `src/core/storageHelpers.ts` | Eksekusi baca/tulis/hapus terkunci workspace (`lockedWorkspaceId`) untuk mencegah kebocoran state memori lintas workspace saat sesi berubah di runtime. |
| `src/core/persistStorage.ts` | Adapter Zustand `persist` ber-namespace workspace untuk 21 store `ecosystem-*-storage`. |
| `src/core/rawStorage.ts` | Pengganti mekanis `localStorage.getItem/setItem/removeItem` bagi modul berbasis React Hook (`useState` + `useEffect`). |
| `src/core/repos/types.ts` | Kontrak `Repository`, `ForbiddenError`, `loadCollectionFromStorage`, `saveCollectionFromStorage`, dan penyaringan seed lama berbasis pencocokan fingerprint persis (`filterExactSeedRecords`). |
| `src/core/bootstrap.ts` | Dijalankan pertama kali di `src/main.tsx` untuk menjalankan `reconcileBulkSnapshots()` secara idempoten (dijaga flag `ws-main:reconcile_v1`). |

### Aturan Keselamatan Data & Migrasi
1. **Jangan menghapus kunci legacy secara destruktif**: Kunci lama (`aio_*`, `client_os_*`, `wira_*`, `credit_data`, `ecosystem-*-storage`) tetap dibaca sebagai fallback **khusus untuk `ws-main`** dan **tidak pernah dibocorkan** ke workspace tenant lain.
2. **Pembacaan Lazy > Penyalinan Massal**: `migrateLegacyKeys()` tidak lagi dipanggil di `bootstrap.ts` agar tidak meninggalkan snapshot basi ketika modul lama masih menulis ke kunci lama.
3. **Aturan Penghapusan Seed**: Data awal/seed lama hanya boleh disaring jika seluruh field cocok persis dengan fingerprint di `src/core/repos/legacySeedFingerprints.ts`; data yang sudah diedit pengguna wajib dipertahankan.
4. **Prioritas Bahasa Terpadu (`getUnifiedLanguage`)**: `${workspaceId}:prefs.lang` → `aio_lang` → `appLanguage` → `"id"`.

### Peta Kepemilikan Kunci Storage
- **Sudah diadopsi ke `${workspaceId}:*` (`ADOPTED_TARGETS`)**:
  - 21 store Zustand `ecosystem-*-storage` (`approvals.ecosystem_v1`, `deliverables.ecosystem_v1`, `clients.interactions_v1`, `documents.asset_manager_v1`, `meetings.ecosystem_v1`, `projects.milestones_v1`, `notifications.ecosystem_v1`, `clients.people_v1`, `projects.resources_v1`, `meetings.schedules_v1`, `templates.ecosystem_v1`, `projects.time_tracker_v1`, `workflows.ecosystem_v1`, `bookmarks.ecosystem_v1`, `collaboration.ecosystem_v1`, `finance.expense_tracker_v1`, `forms.ecosystem_v1`, `goals.ecosystem_v1`, `search.ecosystem_v1`, `analytics.statistics_v1`, `finance.subscriptions_ecosystem_v1`).
  - 4 store Hook mandiri (`legacy.habit_tracker_v1`, `reminders.data_v1`, `database.data_v1`, `wiki.data_v1`).
  - 5 repositori konsultasi domain (`deliverables.wira_consulting_v1`, `documents.wira_consulting_v1`, `meetings.wira_consulting_v1`, `collaboration.wira_messages_v1`, `projects.wira_consulting_v1`).
  - Modul Credit Dashboard (`credit_data` → `finance.credit_data` dan `credit-dashboard:row-configs:v1` → `finance.credit_row_configs_v1`) via `rawStorage` (membaca fallback kunci lama pada `ws-main`, menulis ke namespace workspace).
- **Transisi bertahap**: Modul legacy `aio_*`, `client_os_*`, `wira_*`, dan `life_planner_os_v1_*` dipindahkan secara bertahap ke `rawStorage` / repository tanpa memutus kompatibilitas key lama.

---

## 4. Klasifikasi Modul: SaaS Inti vs Legacy / Pribadi

| Klasifikasi | Contoh Modul | Cakupan Akses |
| :--- | :--- | :--- |
| **SaaS Konsultasi Inti** | `klien`, `proyek`, `task-manager`, `deliverable-manager`, `documents`, `meeting-manager`, `approval-manager`, `collaboration`, `finance` (`valuasi`, `pajak`, `kredit`, `expense-tracker`), `research-frameworks`, `100 Tools Mini MBA`, `partner`, `portal` | Dikelola melalui `MATRIX` dan ditargetkan untuk sinkronisasi backend multi-tenant. |
| **Referensi & Kurasi** | `curated` (10 disiplin bisnis), `value-treated`, `syariah` (akad & prinsip muamalah), `komoditas`, `incoterms`, `frameworkData` | Konten referensi statis / semi-statis yang dapat dipisahkan sebagai data chunk tersendiri. |
| **Legacy / Pribadi** | `src/life-os/`, `src/peh/`, `personal-life`, `family-records`, `home-leisure`, `habit-tracker`, catatan kesehatan & resep (`legacy.*`) | Hanya terbuka untuk `konsultan` di area `hub` (`personal_tools`), dipisahkan dari data tenant klien. |

---

## 5. Strategi Code Splitting & Kinerja Bundle

- **Route-Level Lazy Loading**: Rute selain beranda utama (`/`) di `src/router.tsx` dan peta komponen tertanam di `src/core/routeComponentMap.tsx` dimuat secara malas (`React.lazy` + `<Suspense>`) melalui `src/core/lazyRoute.tsx`.
- **Pemisahan Helper Ringan**: Validator ID rute Syariah (`resolveAkadId`, `resolveProhibitedId`) dipisahkan ke `src/features/syariah/syariahRouteIds.ts` agar guard `beforeLoad` tidak menarik ribuan baris komponen tampilan Syariah ke bundle awal.
- **Pemisahan Chunk Vendor**: `vite.config.ts` memisahkan pustaka pihak ketiga besar (`vendor-react`, `vendor-router`, `vendor-query`, `vendor-motion`, `vendor-icons`, `vendor-date`, `vendor-ui`) untuk caching browser yang lebih efektif.
- **Ketahanan Error Runtime**: `<AppErrorBoundary>` membungkus aplikasi agar error tak terduga menampilkan antarmuka pemulihan (muat ulang / kembali ke beranda) tanpa layar putih.

---

## 6. Batasan Keamanan Sisi Klien & Prasyarat Produksi Multi-Tenant

> **Peringatan Penting**: Saat ini aplikasi berjalan 100% di sisi browser dengan sesi bawaan `DEFAULT_CONSULTANT_SESSION` di `src/core/session.tsx` dan penyimpanan di `localStorage`.

Otorisasi di frontend (`routeAccess.ts`, `permissions.ts`, dan `AppShell`) **hanya berfungsi sebagai kontrol UX dan pagar pengembangan** — bukan batas keamanan produksi. Sebelum menyimpan data tenant nyata secara multi-pengguna, langkah wajib berikut harus diselesaikan:

1. **Autentikasi Backend Nyata**: Ganti `DEFAULT_CONSULTANT_SESSION` dengan sesi terverifikasi server (cookie `HttpOnly`/`Secure` atau JWT bertanda tangan dari penyedia auth seperti Firebase Auth / OAuth / backend API).
2. **Penegakan RBAC & Isolasi Tenant di Server**: Terapkan aturan akses setara `MATRIX` + validasi `workspaceId` / `clientId` / `projectIds` di database/API server (Firestore Security Rules / PostgreSQL RLS / middleware API).
3. **Migrasi Repository ke Backend**: Ganti implementasi `loadCollectionFromStorage` / `saveCollectionFromStorage` di `src/core/repos/*` ke panggilan API / SDK database terautentikasi.
4. **Audit Log & Nonaktifkan Preset Dev**: Pastikan `DEV_ROLE_PRESETS` dan kontrol pergantian peran dev tetap tidak aktif di build produksi (sudah dijaga `import.meta.env.DEV`).

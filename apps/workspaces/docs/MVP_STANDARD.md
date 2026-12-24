# Standar MVP v1.0 — Klasifikasi Kelayakan Fitur & Penanda Pill Hitam (Belum MVP)

Dokumen ini mendefinisikan **5 Kriteria Objektif Standar MVP** yang menjadi acuan penentuan fitur mana yang **sudah lolos MVP (pill netral reguler)** dan mana yang **belum lolos MVP (pill bar hitam pekat, tetap aktif & dapat diklik)**.

Sumber kebenaran kode: `src/core/mvpStandard.ts`.

---

## 5 Kriteria Wajib Lolos MVP

| Kode | Kriteria | Persyaratan | Cara Verifikasi |
| :--- | :--- | :--- | :--- |
| **M1** | **Rute Aktif & Terverifikasi** | Terdaftar aktif di router utama (`src/router.tsx`), dapat dibuka langsung, bukan redirect kosong atau pesan *Belum Tersedia*. | Terverifikasi aktif dan dapat dinavigasi. |
| **M2** | **Arsitektur Domain Khusus** | Memiliki komponen, state, dan antarmuka khusus sesuai domainnya — bukan sekadar sub-tab generik dari `TemplatePrimitives` (`T01–T30`). | Tidak menggunakan wrapper generik template suite. |
| **M3** | **Persistensi State Nyata** | Data pengguna tersimpan dan bertahan lintas refresh (`rawStorage`, `localStorage`, Zustand `persist`, atau context persisten). | Bukan hanya `useState` memori sementara atau data acak demo. |
| **M4** | **Alur Kerja Interaktif Penuh** | Menyediakan aksi inti end-to-end: tambah/ubah/hapus (CRUD), manajemen status, timer/engine, atau pencatatan & filter nyata. | Bukan panduan baca statis atau ringkasan read-only. |
| **M5** | **Kemandirian UX & Kesiapan Pakai** | Berfungsi rapi mulai dari kondisi kosong (*empty state*) tanpa tautan mati, terintegrasi penuh di `AppShell`. | Tidak ada blocker mock atau dependensi yang terputus. |

---

## Ringkasan Kategori Hasil Audit

### 1. Lolos Standar MVP (Pill Reguler Netral, Aktif & Dapat Diklik)
- **Productivity & Work Execution (25 rute)**: `Task Manager`, `Project Manager` (`/proyek`), `Kanban Board`, `Eisenhower Matrix`, `Timeline`, `Calendar` / `Kalender`, `Planner`, `Focus Timer (Pomodoro)`, `Countdown`, `Goal Manager`, `Milestone Manager`, `Deliverable Manager`, `Workflow Manager`, `Approval Manager`, `Meeting Manager`, `Reminder Manager`, `Schedule Manager`, `Resource Manager`, `Template Manager`, `Time Tracker`, `Habit Tracker`, `Notification Center`, `Search Manager`, `Statistics`.
- **Business, Operations & Governance (18 rute)**: `Collaboration Hub`, `Database Manager`, `Documents`, `Forms Builder`, `Asset Manager`, `Expense Tracker`, `Subscription Manager`, `People Manager`, `Interaction Manager`, `Katalog Produk`, `Kredit & Kewajiban`, `Catatan` (`/catatan`), `Decision Log`, serta 5 aplikasi standalone di bawah `/lainnya?app=...` (`retro`, `ticket-desk`, `incident-log`, `meeting-resolutions`, `minutes`).
- **Knowledge, Research & Creative Studio (20 rute)**: `Research Manager`, `Knowledge Base`, `Wiki`, `Notes`, `Bookmark Manager`, `Web Clipper`, `Ideas`, `Design Studio`, `Writing Studio`, `Movies`, `Music`, `Podcasts`, `Photography`, `Interactive Games`, `Code Studio`, `Courses`, `Exams`, `Flashcards`, `Languages`, `Reading List`.
- **Domain Records & Essentials MVP (7 rute)**: `Innovations Hub`, `Vault` (`/vault`, `/records/vault`), `Documents` (`/records/documents`), `Subscriptions` (`/records/subscriptions`), `Budget` (`/records/budget`), `Insurance` (`/records/insurance`).
- **Personal Life, Finance & Home Suites (30 rute)**: `Contacts`, `Health` (beserta sub-tab tracker), `Journal` (beserta sub-tab), `Passwords`, `Workouts`, `Recipes` (beserta sub-tab), `Shopping`, `Trips`, `Kalkulator`, `Life Planner`, `Finance OS`, `Simple Finance`, `Budget Tracker`, `Weight Tracker`, `Doctor Consultation`, `Household Tracker` / `Trunk`, `Wishlist`, `Grocery List`, `Movie Tracker`, `Recipe Book`, `Certificate Tracker`, `Travel Backpack` / `Pouch`, `Personal Notes`, `Personal Journal`, `Personal Habits`, `Personal Contacts`, `Personal Subscriptions`, `Personal Assets`.
- **Strategy & Wealth Spectrum Persisten (6 rute)**: `TOWS Matrix` (`/tows`), `Surety`, `Flow`, `Build`, `Grow`, `Legacy`.
- **Society Stages & Mutual Persisten (10 rute)**: `Development`, `Improvement`, `Reliance`, `Sufficient`, `Interact`, `Interdependence`, `Interest`, `Intersect`, `Insider`, `Outward`.

### 2. Belum Lolos Standar MVP (Ditandai Pill Hitam, Aktif & Dapat Diklik)
- **Sub-Tab Suite Template (`?module=...&tab=...`)**: Modul berbasis `TemplatePrimitives` (`T01–T30`).
- **Viewer Framework Bersama**: `/bcg`, `/porter`, `/pestel`, `/vrio`, `/value-chain`, `/bmc`, `/lean-canvas`, `/framework/*`, dan sejenisnya.
- **Panduan & Kurikulum Statis**: `/incoterms`, `/kurasi`, `/kurasi/*`.
- **Matriks Memori Non-Persisten**: `/swot`, `/asset`, `/earning`, `/liability`, `/expense`, `/financial-health`.
- **Kalkulator / Dasbor Tanpa CRUD Persisten**: `/valuasi`, `/pajak`, `/investasi`, `/zakat`, `/syariah/akad`, `/syariah/terlarang`, `/100-komoditas`, `/10-indeks`, `/physical-commodities`, `/water` (data acak demo).
- **Portal & Ringkasan Baca-Saja**: `/home`, `/partner`, `/portal`, `/portal/pesan`, `/klien`.

---

## Aturan Desain Pill Hitam (Belum MVP)
- **Pill Hitam (Belum MVP)** — Mode Terang: latar hitam solid (`bg-black`), teks putih (`text-white`), border hitam. Mode Gelap: inverted (`dark:bg-foreground dark:text-background dark:border-foreground`).
- **Pill Reguler (MVP)** — Tetap menggunakan gaya netral abu-abu lembut seperti standar antarmuka utama.
- **Interaktivitas**: Seluruh pill (baik MVP maupun belum MVP) adalah tautan hidup (`<Link>`) yang langsung membuka rutenya.

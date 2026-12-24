# Inventaris aplikasi

Pemeriksaan 19–20 Desember 2026 mencakup 16 ZIP. Ada 14 basis kode unik, termasuk dua implementasi yang merujuk Mattermost. Nama arsip merupakan penanda paket. Identifikasi produk mengikuti metadata, entitas, rute, dan fungsi yang ditemukan.

| ID | Paket dan folder audit | Versi | Peran, platform dan kerangka | Penyimpanan dan peristiwa | Titik masuk dan perintah sumber | Cakupan pemeriksaan |
| --- | --- | --- | --- | --- | --- | --- |
| APP01 | gitrepo-runner(1).zip → gitrepo-runner | 0.0.0 | Kolaborasi bergaya Mattermost. Web, React 19, TypeScript, Express 4 | Map dan Set dalam proses, berkas berupa buffer, WebSocket, draf lokal | server.ts, src/main.tsx, npm run dev | 34 entri. Rute dan tampilan ditelaah, sebagian perilaku store dijalankan. bun.lock tersedia. |
| APP02 | zulip-runner(1).zip → zulip-runner | 0.0.0 | Percakapan berbasis topik bergaya Zulip. Web, React 19, TypeScript, Express 4 | Array, Map dan Set dalam proses, SSE, tema peramban | server.ts, src/main.tsx, npm run dev | 31 entri. Rute, store, filter dan komponen ditelaah. Uji store terpilih. Tanpa lockfile. |
| APP03 | wps-office-docker(1).zip → wps-office-docker | 0.0.0 | WPS Office Web Workspace. React 19, TypeScript, Vite, editor peramban | localStorage dengan kunci wps_web_workspace_docs_v1, berkas lokal dan Blob | src/main.tsx, src/App.tsx, npm run dev | 25 entri. Editor, penyimpanan, generator dan utilitas ekspor ditelaah. Mesin rumus diuji. bun.lock tersedia. |
| APP04 | ticktick.zip → ticktick | 0.0.0 | TickTick. Tugas, kalender, matriks, kebiasaan dan sesi. React, TypeScript, Vite | Status lokal, pintasan dan seret-lepas | src/main.tsx, src/App.tsx, npm run dev | 31 entri. src/utils/dates.ts dan quickAddParser.ts → Tick, work, planner. BASE-04. Tanpa bun.lock. |
| APP05 | valot-runner.zip → valot-runner | 0.0.0 | Valot. Proyek, klien, sesi dan laporan. React, TypeScript, Vite | localStorage, ekspor JSON, CSV dan ICS | src/main.tsx, src/App.tsx, npm run dev | 58 entri. src/utils/time.ts → Clock, work, planner. BASE-05. Tanpa bun.lock. |
| APP06 | iotas.zip → iotas | 0.0.0 | Iotas. Catatan Markdown dan kategori. React, TypeScript, Vite | Catatan dalam peramban, berkas, pintasan dan pratinjau | src/main.tsx, src/App.tsx, npm run dev | 27 entri. src/utils/markdown.ts baris 198–513 → Ink, work, library, journal. BASE-06. Ada bun.lock. |
| APP07 | wps-office-web.zip → wps-office-web | 0.0.0 | WPS Web. Perkantoran, tab, lembar jamak dan elemen slide. React, TypeScript, Vite | Penyimpanan peramban, seleksi, pintasan, impor JSON | src/main.tsx, src/App.tsx, npm run dev | 29 entri. src/utils/formulaEngine.ts → Calc, office, journal. BASE-07. Tanpa bun.lock. |
| APP08 | gnome-papers-document-viewer.zip → gnome-papers-document-viewer | 0.0.0 | Papers. Baca, cari dan anotasi PDF, gambar dan CBZ. React, TypeScript, Vite | File, Blob, URL objek, kanvas dan pekerja PDF | src/main.tsx, src/App.tsx, npm run dev | 28 entri. src/utils/pdfEngine.ts mulai baris 13 → Papers, viewer. BASE-08. Ada bun.lock. |
| APP09 | loupe-flathub-installer.zip → loupe-flathub-installer | 0.0.0 | Loupe. Galeri dan pengolahan gambar. React, TypeScript, Vite | File, kanvas, EXIF dan papan klip | src/main.tsx, src/App.tsx, npm run dev | 33 entri. src/utils/exifParser.ts dan imageTransform.ts → Photo, viewer. BASE-09. Tanpa bun.lock. |
| APP10 | showtime-cloner.zip → showtime-cloner | 0.0.0 | Showtime. Pemutar lokal, subtitel dan audio contoh. React, TypeScript, Vite | Elemen video, waktu pemutaran, preferensi dan Web Audio | src/main.tsx, src/App.tsx, npm run dev | 30 entri. src/utils/subtitles.ts dan ambientAudio.ts → Movie, ambient, viewer. BASE-10. Tanpa bun.lock. |
| APP11 | wike-flatpak-runner.zip → wike-flatpak-runner | 0.0.0 | Wike. Pembaca artikel dan koleksi. React, TypeScript, Vite | localStorage, respons MediaWiki, alur permintaan dan riwayat | src/main.tsx, src/App.tsx, npm run dev | 29 entri. src/lib/storage.ts baris 9–68 dan struktur parse MediaWiki → readerOptions dan offlineArticle, library, journal. BASE-11. Ada bun.lock. |
| APP12 | gnome-weather-runner.zip → gnome-weather-runner | 0.0.0 | Weather. Prakiraan per lokasi dan perbandingan. React, TypeScript, Vite | Prakiraan, penyimpanan kota, Open-Meteo dan geolokasi | src/main.tsx, src/App.tsx, npm run dev | 22 entri. src/lib/weather.ts baris 51–257 dan 313–380 → Sky, work, library. BASE-12. Tanpa bun.lock. |
| APP13 | git-repo-runner.zip → git-repo-runner | 0.0.0 | Mattermost alternatif. React 19, TypeScript, Vite 8, Express 4 dan ws 8 | Map dan Set dalam proses, API v4 dan WebSocket | server.ts, src/main.tsx, npm run dev | 37 entri, 31 berkas. Rute server, tipe, klien, komponen, tema dan pengaturan. BASE-13 memakai potongan fungsi. |
| APP14 | satu-super-app.zip → satu-super-app | 0.1.0 | Satu. React 19, TypeScript, Vite dan PWA | Penyimpanan lokal, dua kelompok data dan peristiwa penyelesaian tugas | src/app/App.tsx, npm run typecheck, npm test, npm run build | Dua modul berjalan, tujuh rujukan, pengujian sumber dan BASE-14 |

**Deduplikasi berkas.** Nama dan SHA-256 isi setiap berkas setelah dekompresi cocok untuk gitrepo-runner(1).zip dan gitrepo-runner(2).zip, sebanyak 28 berkas dari 34 entri. Kedua versi zulip-runner cocok untuk 27 berkas dari 31 entri. Karena itu, APP01 dan APP02 mempertahankan ID semula. Paket dengan tanda hubung tambahan memiliki server dan komponen yang berbeda.

**Hasil pemilahan.** Ada 14 proyek web terpisah. APP14 adalah aplikasi PWA dengan pengujian sendiri. Tiga di antaranya masuk pada putaran pertama. Sembilan tambahan berupa klien peramban tanpa server aplikasi mandiri. Ketiga belas manifest sebelum APP14 menyebut react-example dan versi pengembangan yang sama. Isi dan rutenya berbeda. Pada APP01–APP13 tidak ditemukan MASTER_APP, submodul, arsip bersarang, skema migrasi, atau rangkaian tes bawaan. Tidak ada bukti bahwa arsip merupakan distribusi resmi produk yang namanya dirujuk. Paket WPS adalah editor peramban dan pembuat konfigurasi. Tidak ada lingkungan desktop atau kontainer WPS yang dijalankan. Dua WPS memiliki representasi sel dan slide berbeda. Keduanya dicatat sebagai sumber terpisah. Satu implementasi Mattermost tambahan dihitung sebagai basis kode tersendiri. Daftar 13 platform kolaborasi di prompt berfungsi sebagai pembanding produk.

**Konfigurasi dan data.** Petunjuk awal menyebut variabel Gemini. Alur yang dipakai tidak bergantung padanya. Tidak ada kunci yang diperlukan. Data contoh identitas dan autentikasi lama tidak diimpor. Akun baru memakai ID masing-masing. Hanya data sintetis dibuat dari awal. Tidak ada riwayat produksi untuk dimigrasikan.

**Izin penggunaan.** Tidak ada LICENSE proyek atau deklarasi lisensi di 13 manifest. Kode yang diadaptasi dipakai untuk evaluasi internal sesuai tugas. Hak distribusi komersial masih perlu dikonfirmasi kepada pemegang hak. Nama produk di sini menjelaskan asal gaya aplikasi. Tidak ada logo, avatar, atau merek resmi yang disalin ke antarmuka produk.

| Bagian yang digunakan kembali | Asal dan perubahan |
| --- | --- |
| src/auth.mjs | APP01 server/store.ts, hashPassword dan verifyPassword. Anotasi tipe dihapus, nama ekspor ditambahkan. |
| src/adapters.mjs | APP01 searchPosts dan APP02 updateFlags, markTopicAsRead, markStreamAsRead, markDmAsRead, markAllAsRead. Model diproyeksikan sebelum pencarian. Urutan ID anggota disesuaikan ke string. Filter gabungan diadaptasi dari APP02 src/App.tsx. |
| src/office.mjs | APP03 src/utils/formula.ts dan export.ts. Transpilasi dengan Node. Batas kedalaman, referensi, jumlah evaluasi dan ukuran rangkaian teks ditambah. Ekspor visual slide memilih renderer baru agar sampul ikut tampil. |
| Aset | Inter Variable, SIL OFL 1.1, lihat assets/Inter-LICENSE.txt. Geometri ikon Lucide 1.8.0, lihat assets/Lucide-LICENSE.txt. Kedua pemberitahuan disertakan dalam HTML. Logo, ilustrasi profil dan sampul Orbit dibuat untuk contoh ini. |

Kode React, paket Express, Vite dan kunci konfigurasi asal tidak diperlukan untuk menjalankan hasil akhir. Aplikasi sudah membawa dependensi runtime. Paket dan lockfile dalam tests/dom dikhususkan untuk uji tambahan.

## Pemakaian kode dan pustaka

Pada sembilan sumber tambahan, pemeriksaan mencakup manifest, struktur berkas, komponen dan utilitas terkait. Pengujian pembanding mengeksekusi fungsi terpilih. Tidak ada pengujian ujung ke ujung pada antarmuka lama. APP04–APP07, APP09, APP10 dan APP12 menyumbangkan fungsi yang ditranspilasi dari TypeScript dan diisolasi per objek dalam `src/sources.mjs`. Bagian normalisasi Weather menerima objek data. Bagian permintaan HTTP asal dikeluarkan. APP08 memakai injeksi dependensi di `src/papers.mjs`, pemeriksaan arsip, dan pengenalan PNG. Mesin audio APP10 berada di `src/ambient.mjs`. APP11 memakai adaptor artikel lokal dan batas pengaturan baca yang dibandingkan dengan fungsi asli.

`assets/NOTICE.txt` menyimpan versi dan pemberitahuan untuk Marked, PDF.js, pdf-lib, font standar PDF, UPNG, JSZip, pako serta tslib. Kode siap pakai berada di assets dan disematkan ulang saat membangun paket. Izin pustaka tidak otomatis mencakup proyek sumber. Versi ini disiapkan untuk evaluasi internal.

### Pemakaian tambahan dalam 0.3.0

- APP01 memasok palet. APP07 memasok pembuat templat, foto sampul dan palet presentasi dalam src/templates.mjs. APP08 memasok pembuat dua PDF contoh. APP10 memasok gambar, durasi dan trek subtitel untuk tiga klip WebM 640 × 360 yang dirender lokal dengan FFmpeg dan dibundel di src/samples.mjs. Contoh media mengikuti batas evaluasi internal yang sama dengan kode.
- KaTeX 0.16.22 dan font WOFF2 tertanam di assets/katex.min.js dan assets/katex.min.css. ws 8.18.3 terbundel sebagai assets/ws.cjs untuk server Node. Lihat assets/NOTICE.txt. Tidak ada CDN, kunci aplikasi atau instalasi runtime.
- Adaptor web di src/extensions.mjs dan src/webtools.mjs menangani permintaan lanjutan atas tindakan pengguna. Artikel Wikipedia memiliki tautan sumber dan lisensi. Izin media terkait dapat berbeda. Informasi cuaca daring bersumber dari [Open-Meteo](https://open-meteo.com/).
- Dependensi tes terisolasi berupa jsdom 26.1.0, ical.js 2.2.1, fake-indexeddb 6.0.1 dan web-audio-engine 0.13.4. Paket aplikasi tidak memuat direktori node_modules. Lockfile uji mencatat dependensi transitif.

### APP13 di versi 0.4.0

Pemetaan bersumber dari `server.ts`, `src/types/mattermost.ts`, `src/api/client.ts` dan komponen React. Fungsi alamat, aturan sebutan, filter pencarian dan pengelompokan utas diadaptasi ke JavaScript serta dibandingkan dengan potongan TypeScript asli. Rute lokal menjadi adaptor atas model Sphere. Proses Express sumber, layanan luar dan pemasangan dependensi sumber tidak dijalankan. Tidak ada avatar JPG, data akun contoh asal, konfigurasi lingkungan asal atau dependensi AI yang dipindahkan. Nama dalam metadata tidak membuktikan asal distribusi maupun izin komersial. Telusuri lisensi sebelum membagikan kode turunan ke luar tim.

## APP14 · Satu

Satu menyatukan Tugas dan Waktu. Nomor APP01 dan APP08 dalam daftarnya merujuk ke APP04 dan APP05 di Sphere. Arsip awal tetap utuh. Dari 44 baris, Satu mencatat 16 selesai, 9 parsial dan 19 belum diimplementasikan. Tujuh di antaranya adalah nama modul yang direncanakan. Berkas [padanan-satu.csv](padanan-satu.csv) memisahkan hasil asal dari pengujian di Sphere.

Perilaku yang telah tercatat mempertahankan ID lama. APP14 menyumbang 13 ID untuk aturan, penghubung antarmodul dan antarmuka yang diperiksa di kode Satu. Pengujian memakai salinan terpisah dan dependensi terkunci. Skrip e2e milik Satu tidak dijalankan.

NOTICE.md Satu menjelaskan perbedaan pernyataan lisensi Valot antara Apache-2.0 dan MIT. Izin distribusi belum dipastikan. Ikon PWA dibuat untuk Sphere. Aset merek dan font Satu tidak dipindahkan. Paket ini disiapkan untuk evaluasi internal.

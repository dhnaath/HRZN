# Verifikasi lokal · 19–24 Desember 2026

**Versi 0.8.0. Seluruh 76 uji inti, 55 uji antarmuka otomatis dan 14 kelompok pembanding lulus. Kedua mode PiP lulus di Chrome pada 0.5.2. Instalasi OS masih terbuka.** Delapan pemeriksaan daring terakhir dijalankan pada 0.5.1. Uji antarmuka UI-01 sampai UI-25 dicatat pada dua versi pertama. UI-26 sampai UI-30 diamati pada pratinjau lokal versi ketiga. Nomor TEST merujuk pengujian yang dijalankan ulang pada bundel saat ini.

Lihat [pemeriksaan terbaru](#versi-080) untuk hasil peramban dan pengecualian. Catatan percobaan sebelumnya dipertahankan sesuai versi.

## Eksekusi ulang

Lingkungan uji Linux, Node.js v24.24.0 dan Chromium melalui pratinjau lokal. Jalankan dari direktori proyek. Bukti eksekusi otomatis ada di [hasil lokal](hasil-lokal.txt), [hasil antarmuka](hasil-antarmuka.txt) dan [hasil pembanding](hasil-pembanding.txt).

```sh
node scripts/build.mjs
node --check server.mjs
for f in src/*.mjs scripts/*.mjs tests/*.mjs; do node --check "$f" || exit 1; done
node --test tests/*.test.mjs
npm ci --ignore-scripts --prefix tests/dom
node --test tests/dom/extra.mjs
node tests/baseline.mjs ../audit
```

Untuk perintah terakhir, arahkan argumen ke folder eksternal hasil ekstraksi dengan 14 folder sesuai nama pada inventaris, tanpa akhiran (1). Hanya jalankan pembanding untuk salinan yang telah ditelaah. Arsip asal tidak ikut disertakan. Aplikasi dan 76 uji inti tetap berjalan tanpa salinan lama.

| Pemeriksaan | Status | Lingkup |
| --- | --- | --- |
| Bangun HTML dan periksa sintaks | Lulus | Seluruh modul proyek dan bundel gabungan diperiksa. Tidak diperlukan pemasangan npm. |
| TEST-001 s.d. TEST-018 | Lulus | Aturan domain, data, pencarian, rumus, Docker, HTTP, cookie, aliran peristiwa, kebijakan dan restart. Setiap kasus menggunakan data sintetis. |
| BASE-01 | Lulus | Store APP01 dan Sphere. Urutan peserta DM, reaksi dua kali dan empat variasi pencarian dengan isi sama. |
| BASE-02 | Lulus | Store APP02 dan Sphere. Topik baku, tolak pesan kosong, ubah kapitalisasi grup, selesai dan buka lagi, reaksi dan baca. |
| BASE-03 | Lulus | Fungsi WPS asli dan adaptasi. 19 ekspresi dikali lima format keluaran, termasuk referensi, pembagian nol dan siklus. |
| Build UI lama dan lint TypeScript sumber | Belum dijalankan | Paket pengembangan sumber belum dipasang. Tes membandingkan fungsi TypeScript murni yang dijalankan Node. Tidak ada skrip tes bawaan di paket yang diperiksa. Proyek tujuan merupakan JavaScript dan tidak menetapkan pemeriksa tipe atau linter terpisah. |
| Migrasi dan uji departemen | Belum dijalankan | Tidak ada data atau organisasi uji. Tidak ada keputusan migrasi. |

Untuk eksekusi internal, direktori pustaka uji dipisahkan dari checkout. Perintah aktual tambahan adalah `SPHERE_TEST_ROOT=../../audit-deps node --test tests/dom/extra.mjs` dan `node tests/baseline.mjs ../../audit`. Langkah di atas memakai posisi folder standar untuk paket hasil ekstraksi. Lihat [hasil uji antarmuka](hasil-antarmuka.txt). Log lulus berdasarkan asersi pada data sintetis. Waktu uji dapat berubah.

## Skenario antarmuka versi pertama

| ID | Tindakan pada data contoh | Hasil yang diamati | Status |
| --- | --- | --- | --- |
| UI-01 | Buka presentasi dari pesan Rio, ubah subjudul dan muat ulang. | Indikator kembali ke Tersimpan dan teks baru muncul pada kartu kanal. | Lulus |
| UI-02 | Buka utas, ketik dan kirim balasan lokal. | Isi tampil di utas, kolom kosong, penghitung berubah dari 3 ke 4. | Lulus |
| UI-03 | Buka Anggaran Kampanye, ubah B2 dari 3 menjadi 4. | D2 berubah dari 1.200.000 menjadi 1.600.000. D5 berubah dari 3.800.000 menjadi 4.200.000. Waktu pembaruan berubah di kanal. | Lulus |
| UI-04 | Periksa area 390 × 844 dan 926 × 755 di Chromium, lalu desktop 1363 × 936. | Navigasi, panel detail, pustaka, editor dan kotak pesan dapat dijangkau. Tata letak diperiksa melalui viewport simulasi, tanpa perangkat fisik. | Lulus |
| UI-05 | Centang Uji halaman produk pada playbook contoh. | Tiga dari lima langkah menjadi empat dari lima. Indikator kanal berubah dari 60% ke 80%. | Lulus |
| UI-06 | Buat dokumen, ketik lima kata dan bagikan ke kanal contoh. | Buka lewat pesan dan cocokkan isi. Teks tetap sama dan versi tersimpan. | Lulus |
| UI-07 | Gabungkan from:rio, topic:"materi presentasi" dan is:pinned. Tekan Enter. | Satu hasil sesuai muncul dan membuka kanal asal. | Lulus |
| UI-08 | Tayangkan slide 1 lalu 2, unduh presentasi HTML dan tiga format Writer. | Judul slide kedua benar. Empat peristiwa unduhan diterima peramban. Belum diperiksa di Word atau PowerPoint. | Lulus |
| UI-09 | Buka PDF satu halaman. Impor CSV dengan B2=3, C2=24 dan D2 berisi rumus perkalian. Ekspor ulang. | Teks PDF terlihat. Grid dan berkas ekspor sama-sama berisi 72. | Lulus |

## Pengujian otomatis versi kedua

Perintah di atas dijalankan kembali pada versi hasil pemulihan. Pembanding memanggil kode sumber terpilih dengan masukan yang sama. UI penuh aplikasi lama tidak dijalankan. Log yang disertakan adalah keluaran pengujian akhir. Kasus dan asersi terperinci ada di `tests/work.test.mjs`, `tests/local.test.mjs` dan `tests/baseline.mjs`.

| ID | Masukan dan hasil yang diperiksa | Status |
| --- | --- | --- |
| TEST-019 | Bundel HTML, halaman pribadi, papan, kalender, pencarian, ketiga editor, impor WPS dan suhu contoh. DOM minimal untuk perenderan tanpa interaksi. | Lulus |
| TEST-020 – TEST-023 | Tugas cepat, penolakan tanggal 31 Februari, penerus tunggal saat dibuka lagi, sampah, duplikasi, empat sumber dan rekor kebiasaan. | Lulus |
| TEST-024 – TEST-025 | Jeda lima detik, batas 1.500 detik, pembatalan dan istirahat. Tarif IDR 12.000 dan USD 10 menghasilkan 6.000 dan 5 untuk dua sesi masing-masing 30 menit. | Lulus |
| TEST-026 – TEST-027 | Format tebal, centang, kategori, pemulihan kedua tanpa duplikasi dan pembatalan seluruh impor ketika satu ID kosong. | Lulus |
| TEST-028 – TEST-029 | SUMIF menghasilkan 4. Rata-rata 3. Lembar dan bintang dipertahankan. Prakiraan 24 jam dan tujuh hari, 0°C setara 32°F. | Lulus |
| TEST-030 – TEST-031 | SRT dan VTT cocok pada detik 1,5. Gambar 96 × 64 memiliki rasio 3 banding 2. PDF baru diberi sorotan, dibuka ulang dan diperiksa aliran isi halamannya. | Lulus |
| TEST-032 – TEST-034 | Kuadran TickTick, kunci Iotas, durasi Valot, pemindahan gaya, jumlah otomatis, struktur artikel serta batas ukuran huruf. | Lulus |
| TEST-035 | Dua permintaan server dengan revisi sama menghasilkan satu penerimaan dan satu penolakan. Hanya satu salinan setelah restart dan profil lain tidak melihatnya. | Lulus |
| BASE-04 – BASE-07 | Parser, tanggal dan rekor TickTick, durasi Valot, penekanan serta centang Iotas dan rumus WPS Web. | Lulus |
| BASE-08 – BASE-10 | Pencarian Papers dengan objek halaman sintetis, rasio Loupe dan batas waktu cue Showtime. | Lulus |
| BASE-11 – BASE-12 | Rentang ukuran Wike dari penyimpanan simulasi serta konversi dan kondisi Weather. | Lulus |

## Skenario antarmuka versi kedua

Pengujian menggunakan data sintetis. Setelah sesi kerja dimuat ulang, paket dirakit kembali dari draf pertama, arsip sumber dan peta fitur. Alur utama di bawah dicoba ulang di Chromium. Simulasi layar kecil memakai halaman pengujian sementara yang dikeluarkan dari hasil akhir. Peristiwa unduhan membuktikan permintaan diterima peramban, tanpa membuktikan kesetiaan setiap piksel atau kompatibilitas program lain.

| ID | Masukan dan pengamatan | Status |
| --- | --- | --- |
| UI-10 | Tambah cepat di lebar 390 px dengan `Periksa prototipe besok !high #Studio`. Setelah muat ulang terlihat Besok dan #studio. | Lulus |
| UI-11 | Mulai fokus dari tugas, jeda setelah empat detik lalu simpan. Laporan berisi empat detik. Ekspor ke lembar kerja menempatkan judul di B2 dan angka 4 di E2. | Lulus |
| UI-12 | Salin Ringkasan rapat produk menjadi tugas. Tiga langkah terbawa dengan satu tanda selesai dan tautan sumber. | Lulus |
| UI-13 | Tambah lembar dan kembali ke lembar pertama. B2 dan E2 tetap berisi hasil asli. | Lulus |
| UI-14 | Buka PDF uji lokal, cari Sphere, satu hasil pada halaman pertama. | Lulus |
| UI-15 | Buka komik CBZ berisi tiga gambar. Tombol berikutnya mengubah halaman 1 menjadi 2 dari 3. | Lulus |
| UI-16 | PNG 96 × 64 diputar menjadi 64 × 96. Urungkan mengembalikan 96 × 64. | Lulus |
| UI-17 | Buka WebM, muat SRT satu baris, lompat 10 detik. Teks uji tampil. | Lulus |
| UI-18 | Acak dari koleksi lokal. Judul Ritme kerja tim beserta dua subjudul muncul. | Lulus |
| UI-19 | Pada ukuran 390 × 844, buka navigasi dan centang Jurnal harian. Rekor naik dari 2 ke 3 dan bertahan sesudah pemuatan ulang. | Lulus |
| UI-20 | Pada ukuran 926 × 755, simpan catatan dengan judul Tindak lanjut dan butir Cek laporan. Salin ke Writer. Judul dan butir terbaca. | Lulus |
| UI-21 | Contoh simulasi Jakarta 28°C dan impor Makassar 29°C. Jam berbeda satu jam. Label membedakan asal data. | Lulus |
| UI-22 | Cari isi susun tindak lanjut, satu hasil. Impor JSON MediaWiki, subjudul Perencanaan muncul. | Lulus |
| UI-23 | Simpan penanda Baca nanti. Pencarian ditinjau memberi satu hasil. Peristiwa unduh Markdown terkonfirmasi di tampilan utama. Simulasi tablet tidak mengonfirmasi unduhan terpisah. | Lulus untuk desktop |
| UI-24 | Periksa properti PDF 1.3 satu halaman. Unduh PNG hasil rotasi dan tutup gambar. Berkas lain masih di koleksi. | Lulus |
| UI-25 | Unduhan bingkai WebM dipicu. Buka ulang video setelah berpindah berkas dan teks pada detik 10 kembali tampil. | Lulus |


## Versi 0.3.0

| Uji | Masukan dan bukti | Hasil |
| --- | --- | --- |
| TEST-036 – TEST-038 | Profil dengan emoji dan julukan, keputusan admin, dua lampiran, rentang, langganan, WS dua sesi lokal. Periksa ID peristiwa, penerima, pesan tersembunyi dan koneksi saat keluar. | Lulus |
| TEST-039 – TEST-042 | Warna daftar, penghapusan terkonfirmasi di lapisan tindakan, istirahat 840 detik, impor ulang TickTick, dua entri bertarif, Valot aktif, preferensi dan reset. | Lulus |
| TEST-043 – TEST-045 | Dua evaluator, lebar, urut menurun, profil Docker, render matematika tanpa jaringan serta rumus dan kode literal. | Lulus |
| TEST-046 – TEST-049 | Respons tiruan untuk artikel, acak, harian, lokasi, penolakan, 503, prakiraan tujuh hari dan perubahan satuan. Riwayat bercabang, penanda dan privasi. | Lulus |
| TEST-050 – TEST-051 | Protokol URL, rasio, EXIF buatan, dua PDF dibuka ulang dengan anotasi Unicode dan pemeriksaan tiga kontainer WebM serta trek. | Lulus |
| TEST-052 – TEST-055 | DOM atas HTML terbangun. Teks kaya, pembersihan skrip, ekspor KaTeX, simpan dan buka enam templat JSON, rentang, panah, urutan lapisan, bab, infobox dan penelusuran artikel. | Lulus |
| TEST-056 – TEST-059 | Draf waktu, durasi acara dibaca ical.js, 168 petak jam, empat kuadran, gulir, saran obrolan, grafik cuaca, tutup dan buka media, antarmuka PiP dan klip dengan pengganti API. | Lulus |
| TEST-060 – TEST-062 | Tiga profil audio menghasilkan sampel bernilai terhingga dan tidak senyap, lalu berhenti. Tidak ada permintaan GPS sebelum konfirmasi. Prakiraan tiruan diperbarui. Lampiran kedua masuk ke berkas dan koleksi uji terpisah per profil. | Lulus |
| TEST-063 – TEST-065 | Catatan menjadi tugas dengan tiga langkah, fokus lalu ekspor lembar pribadi. Periksa isolasi sesi, penghitung baca terpisah, draf, Ctrl K, penyuntingan anotasi, kuota ditolak dan pilihan pangkas. | Lulus |
| UI-26 | Chromium memuat WebM sintetis dari URL HTTP loopback. Durasi 30 detik, posisi 10 detik, lebar video 160 px dan laju 1,25×. Berkas uji sementara dikeluarkan dari paket. | Lulus |
| UI-27 | Fjord Dawn dibuka pada resolusi lebar 640 px dan durasi 60 detik. Teks subtitel tentang lentera terlihat pada detik ke-10. | Lulus |
| UI-28 | PDF Grid & Type. Bentangan dua halaman memuat dua kanvas isi dan satu kanvas anotasi. Empat thumbnail muncul. Memilih nomor 4 membuka halaman 4/4. | Lulus |
| UI-29 | Tutup PDF, buka kembali, simpan ke koleksi, muat ulang halaman dan buka salinan lewat Koleksi. Posisi baca kembali pada 4/4. | Lulus |
| UI-30 | Pilih Quarterly Pitch Deck dari sembilan templat. Status tersimpan, dua slide dan judul Quarterly Strategy Update terlihat di mode tayang. | Lulus |

### Arti hasil dan batas verifikasi

- Pada versi 0.3, sebanyak 127 ID mempunyai setidaknya satu skenario terkait yang lulus. ID sumber, kasus uji dan kemampuan tujuan merupakan tiga hitungan berbeda. Satu uji dapat mendukung beberapa ID. Lulus menunjukkan hasil pada skenario yang dicatat, tanpa menjamin seluruh perilaku aplikasi asal atau setiap perangkat.
- TEST-051 semula gagal karena objek pengaturan worker belum disediakan dan nilai Array melintasi dua konteks JavaScript terpisah. Uji diubah agar sampel dan pdf-lib memakai konteks sama. Keduanya diperiksa lagi setelah ekspor. Variasi CONCAT dari APP03 tetap memakai evaluator klasik ketika dipilih.
- **Belum dijalankan pada 0.3.0** untuk GPS fisik, panggilan langsung Wikipedia dan Open-Meteo, video dari host HTTPS eksternal, akses sistem operasi untuk PiP dan papan klip, printer fisik, runtime Docker, kualitas audio pada perangkat, uji beban dan peluncuran organisasi. Layanan produksi dan akun nyata tidak dibutuhkan untuk pengujian ini.
- Fitur yang bergantung pada lingkungan memiliki uji kontrak lokal. Bukti penyedia eksternal dan izin perangkat tetap terbuka. Uji pengaturan, respons sukses dan kegagalan tidak memberikan jaminan ketersediaan jaringan, batas layanan maupun kompatibilitas lintas peramban. Pengujian DOM tidak mengukur presisi tata letak cetak.
- Tidak ada ID tanpa tujuan, tanpa skenario terkait, gagal atau terhambat pada cakupan uji lokal. Ketika menguji di perangkat lain, gunakan profil uji kosong. Coba penolakan izin terlebih dahulu, periksa cadangan, kemudian pulihkan melalui salinan profil yang terpisah.

## Versi 0.4.0

Tiga catatan UI berikut diamati pada Chromium dengan data sintetis. UI-01 hingga UI-30 tetap menjadi catatan historis. Pengujian otomatis terdahulu dijalankan ulang bersama kasus baru. Satu ID dapat berbagi uji dengan ID lain.

| Bukti | Pemeriksaan | Hasil |
| --- | --- | --- |
| TEST-066 dan TEST-067 | Tim, inisial, sambutan, alamat tetap, benturan alamat, kanal utama, undangan ganda, hak pemilik, penyaringan pencarian, simpan dan pulihkan dari serialisasi. | Lulus |
| TEST-068 dan TEST-069 | Sebutan lengkap, bisu, pengecualian pengirim, preferensi akun, urutan utas, peserta, perintah kosong dan perintah yang tidak dikenali. | Lulus |
| TEST-070 hingga TEST-072 | Server loopback. Ping, sesi, profil, preferensi, tim, ID demo, DM, kanal privat, WebSocket tiga akun, pencarian, arsip, lampiran, perubahan pesan dan perintah. | Lulus |
| TEST-073 hingga TEST-076 | DOM HTML hasil build. Buat, cari anggota, undang, arsip, pulihkan, favorit, pencarian dengan panah, Markdown, fallback salin, buka DM, balasan dan ruang lingkup mengetik. | Lulus |
| TEST-077 | Socket dan timer tiruan menguji ping, dua jeda sambung ulang dan pembatalan saat keluar. | Lulus |
| BASE-13 | Alamat pada enam masukan, sebutan kanal bisu, empat pencarian dan urutan utas beserta peserta. Fungsi asli diambil dari server.ts dan GlobalThreadsView.tsx. Data sintetis sama disalurkan ke adaptasi Sphere. | Lulus |
| UI-31 | Buat kanal privat Riset Produk dengan alamat Riset Q4. Tautan #riset-q4 muncul. Tambah favorit dan buka Pilihan kanal. | Lulus |
| UI-32 | Arsipkan kanal tadi, periksa perpindahan ke umum, muat ulang, buka Studio Orbit → Arsip kanal → Riset Produk → Pulihkan. Entri pembuatan, pemulihan dan tanda favorit terlihat. | Lulus |
| UI-33 | Daftar utas menampilkan tiga peserta. Buka dan balas utas membawa pengguna ke peluncuran-produk dengan panel Balasan dan bidang Tulis pesan. | Lulus |

Pada versi 0.4.0, seluruh 149 ID memiliki setidaknya satu pengujian terkait yang lulus pada cakupan lokal. Tidak ada ID tanpa tujuan, tanpa skenario, gagal atau terhambat. Angka tersebut tidak menyatakan bahwa setiap kombinasi kondisi telah diuji. Perintah `node --check` juga mencakup `tests/dom/*.mjs`. Ketiga log hasil memuat hasil versi ini. Pembandingan memakai salinan sumber eksternal. Node memberikan peringatan eksperimental saat menghapus anotasi TypeScript di uji pembanding.

Verifikasi UI-31 sampai UI-33 memakai status dan elemen halaman Chromium. Pengambilan gambar layar daftar utas melewati batas waktu, sehingga penilaian visual detail tidak dilakukan. Papan klip sistem, jaringan yang benar-benar terputus dan sambungan klien Mattermost resmi tidak diuji. Validasi izin menggunakan profil dan server uji lokal.

## Versi 0.5.0 · 20 Desember 2026

Pada 0.5.0, seluruh 90 TEST dan 14 BASE dijalankan dengan Node.js 24.24.0. Pengujian DOM memakai dependensi terisolasi dengan `SPHERE_TEST_ROOT`. Pengujian pembanding memakai salinan sumber dalam 14 folder termasuk `satu-super-app`. Node memberi peringatan fitur eksperimental saat melepas anotasi TypeScript. Pengujian tetap lulus. Catatan UI sebelumnya adalah observasi historis.

| Pemeriksaan | Bukti dan hasil yang diharapkan | Hasil |
|---|---|---|
| TEST-078 | Token Indonesia dan Inggris, tanggal lewat, tanpa tanggal serta pengurutan | Lulus |
| TEST-079 dan TEST-080 | Satu timer, pergantian dan jeda. Tutup hanya yang terkait, urungkan tanpa menggandakan tugas berikutnya | Lulus |
| TEST-081 | Kelompok aktif, gabungan tag, perhitungan tarif tiap entri, pemisahan mata uang dan batas pekan | Lulus |
| TEST-082 | Hapus kategori tanpa menghilangkan riwayat | Lulus |
| TEST-083 dan TEST-084 | Gabung, ganti, data rusak, duplikasi, ekspor ulang, sesi aktif atau jeda serta batas reset | Lulus |
| TEST-085 | Permintaan HTTP lokal untuk server utama, manifest, ikon dan pintasan | Lulus |
| TEST-086 | Simulasi cache dan jaringan terputus, pengecualian API dan alamat eksternal | Lulus |
| TEST-087 dan TEST-088 | DOM hasil build. Beranda, pelacakan, selesai, urungkan, perintah, tema dan judul bahasa | Lulus |
| TEST-089 dan TEST-090 | Dialog cadangan, batal, ganti sesi, filter, hapus daftar, kelompok dan pencarian langsung. Satu contoh 900 detik meski dipilih dua kali | Lulus |
| BASE-14 | Enam masukan cepat, urutan kelompok, pembatalan pengulangan, durasi per tugas, pekan dan sesi aktif. Fungsi isSatuBackup dan normalizeLoaded asli menerima ekspor Sphere setelah serialisasi JSON. Kedua entri merujuk tugas yang ada | Lulus |
| UI-34 | Chromium lokal. Tambah Susun laporan #kerja !tinggi, mulai sesi dan selesaikan. Progres naik dari 0 ke 25 persen pada empat tugas uji. Urungkan membuka lagi tugas. Durasi empat detik tetap tercatat | Lulus |
| UI-35 | Laporan waktu berisi dua sesi dengan total delapan detik. Ketik kerja. Hanya Susun laporan selama empat detik yang tampil. Kembali ke Hari ini | Lulus |
| Sumber Satu 0.1.0 | Salinan terpisah dengan npm ci --ignore-scripts --no-audit --no-fund, npm run typecheck, npm test dan npm run build. Empat berkas uji, 60 kasus. Lihat hasil-satu.txt | Lulus |
| Lingkungan perangkat | Pemasangan PWA di OS, jaringan sungguh-sungguh diputus, skrip e2e lama Satu, uji seluruh ukuran layar dan konfirmasi suara fisik | Belum dijalankan |

Setiap ID utama memiliki skenario yang lulus. Satu kasus dapat menyentuh beberapa ID. Angka tersebut tidak menyatakan bahwa setiap kombinasi data, API, perangkat dan tindakan sudah diuji. Tidak ada prosedur lint terpisah di manifest Sphere dan Satu. Pemeriksaan sintaks mencakup server, modul, skrip, pengujian dan service worker.

## Versi 0.5.1

20 Desember 2026 · Node.js 24.24.0 dan Chrome pada lingkungan pengujian. Data contoh berada pada profil uji. Server lokal hanya menerima koneksi loopback. Perubahan tidak memerlukan kunci API.

### Hasil otomatis

| ID | Status | Cakupan |
|---|---|---|
| TEST-001–090 dan BASE-01–14 | Lulus | Pemeriksaan regresi, termasuk data tugas dan waktu serta uji referensi |
| TEST-091 | Lulus | HTTP server Node. Pengalihan /offline, cakupan, ID, awal, tiga pintasan, ikon PNG dalam ukuran 192 dan 512 piksel, pemeriksaan MIME. Manifest dimuat lebih awal dan terpisah dari HTML berkas dan mode server utama. |
| TEST-092 | Lulus | Simulasi pemuatan, kehilangan ikon, respons 503, penolakan 403, pengecualian API dan laporan berkas. |
| TEST-093 | Lulus | Pilihan hari sebelumnya, pergantian tahun, label tanggal dan daftar host gambar. |
| TEST-094 | Lulus | Pembersihan sumber besar, batas ukuran dan izin gambar di dalam tautan. |
| TEST-095 | Lulus | Sinyal pemasangan tiruan. Dialog tidak tersedia, batal, menerima dan appinstalled diperiksa terpisah. Tidak ada penandaan terpasang hanya karena persetujuan. |
| TEST-096 | Lulus | Simulasi cache belum lengkap dan lengkap, sumber disimpan di memori halaman saat pekerja luring berhenti, mode standalone. |
| LIVE-01–08 | Lulus | Delapan permintaan uji atau rangkaian permintaan langsung. Ringkasan tanpa isi artikel, token atau data profil di [hasil-layanan.txt](hasil-layanan.txt). |

Perintah untuk uji daring setelah dependensi uji DOM tersedia adalah `node tests/live.mjs --live`. Perintah `npm run test:live` menjalankan skrip yang sama. Alamat kota dan istilah pencarian berupa data publik tetap. Batas waktu 30 detik per pemeriksaan jaringan. Perintah ini tidak dijalankan otomatis saat aplikasi dibuka. Ketersediaan, panjang isi, jumlah hasil dan tanggal dapat berubah.

### Catatan Chrome

| ID | Status | Observasi |
|---|---|---|
| UI-36 | Lulus | PWA statis pada loopback. Panel menampilkan sumber Jaringan, pengendali aktif, IndexedDB dan 5 dari 5 berkas. Setelah server berhenti, koneksi langsung gagal dengan ECONNREFUSED. Muat ulang normal membuka beranda melalui Cache lokal. |
| UI-37 | Lulus | Ketika server mati, masukkan Periksa arsip luring #uji. Muat ulang kedua mempertahankan tugas serta kota yang disimpan. Tugas tetap ada sesudah server hidup kembali. |
| UI-38 | Lulus | Wikipedia Indonesia. Edisi saat pengujian hanya memiliki gambar. Daftar terdahulu menampilkan tanggal aktual 2026-12-18. Pencarian Kopi memberi delapan hasil. Artikel berhasil dibuka dengan daftar isi. Foto pertama berukuran lebar 250 piksel ketika diizinkan. Tanpa izin tidak ada elemen gambar yang dimuat dalam bacaan. |
| UI-39 | Lulus | Open-Meteo. Cari Bandung, pilih Kota Bandung di Jawa Barat. Tampil 24 nilai per jam dan tujuh hari. Tombol Segarkan memperbarui satu lokasi tanpa membuat salinan kedua. |
| UI-40 | Lulus | Sampel publik [flower.mp4](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4) melalui Berkas lokal → Putar URL. Video 960 × 540 mencapai 5,055 detik dari 5,055 detik tanpa kesalahan pemutar. |
| UI-41 | Lulus | Server Node pada cakupan /offline/. Halaman server utama memakai penyimpanan terpisah. Setelah server dihentikan dan koneksi ditolak, beranda, tugas uji dan artikel tersimpan dapat dibuka kembali. Teks artikel pada DOM berjumlah sama. Build akhir menunjukkan Cache lokal dan 5 / 5 saat halaman dimuat ulang. Periksa lagi memberikan hasil sama setelah jeda. |
| UI-42 | Terhambat | Tombol Pasang aplikasi menampilkan petunjuk cadangan. Peramban uji tidak memberikan beforeinstallprompt atau konfirmasi appinstalled. Pemasangan sistem operasi dan buka ulang dari ikon belum terverifikasi. |
| UI-43 | Terhambat pada 0.5.1, lulus pada 0.5.2 | Tombol Picture-in-Picture telah dicoba. Jendela pemutaran terpisah tidak terkonfirmasi. Pemutaran biasa selesai. |

Saat server asal dimatikan, koneksi perangkat ke internet secara umum tetap tersedia. Kami tidak menggunakan GPS fisik. TEST-048 dan TEST-061 memeriksa otorisasi dan koordinat sintetis. Pengujian langsung menggunakan kota publik dari pencarian. Panggilan antarpengguna, sinkronisasi layanan resmi dan jaringan produksi tetap di luar rancangan lokal.

Panduan penerimaan untuk perangkat sasaran tersedia di [README](../README.md). Buka melalui /offline/, periksa status, pasang bila ditawarkan dan jalankan dari ikon. Kriteria penerimaan tambahan adalah jendela mandiri yang memuat tugas uji setelah server asal dihentikan. Periksa [panduan instalasi web.dev](https://web.dev/articles/install-criteria) untuk kondisi pemasangan di peramban.


## Versi 0.5.2

20 Desember 2026 · Chrome di lingkungan uji jarak jauh · profil sintetis · halaman lokal versi luring

| ID | Hasil terbaru | Bukti langsung |
|---|---|---|
| UI-42 | Belum terverifikasi | Menu Pasang aplikasi dicoba di `/offline/` dan `/offline/?uji=ikon`, disertai pemeriksaan ulang setelah interaksi. Chrome memberi petunjuk pemasangan manual. Mode tetap Tab peramban. Tidak ada konfirmasi pemasangan atau peluncuran dari ikon. Desktop sistem operasi tidak tersedia. |
| UI-43 | Lulus | Fjord Dawn.webm diputar berulang. PiP video 363 × 204 aktif dengan video yang sama. Penghitung mencapai 8 detik dan menekan tombol lagi mengembalikan pemutar. |
| UI-44 | Lulus | Document Picture-in-Picture membuka jendela Sphere · Picture-in-Picture terpisah. Area pemutaran yang dilaporkan berukuran 1083 × 781. Gambar lanskap dan kontrol video terlihat di jendela kedua. Pemutaran terukur 20 detik. Setelah tombol ditekan kembali hanya jendela utama yang tersisa. |
| UI-45 | Lulus | Uji ikon membuka panel status otomatis. Sumber Jaringan, sistem penyimpanan IndexedDB, pengendali aktif dan 5/5 berkas tersedia. Setelah server dihentikan, permintaan langsung gagal dengan ECONNREFUSED. Muat ulang di tab yang sama memakai Cache lokal dengan 5/5 berkas. Riwayat peluncuran mandiri tetap kosong. |
| UI-46 | Lulus | Dari cache, PiP video aktif 6 detik dan PiP jendela aktif 14 detik. Penutupan langsung jendela kedua mengembalikan video 640 × 360. Waktu putar bergerak dari 28,413 ke 33,673 detik setelah kembali ke halaman. Video dijeda setelah uji. |

Ukuran menunjukkan dimensi yang dilaporkan peramban dalam piksel CSS. Waktu menunjukkan bagian video yang diamati selama pengujian. Jaringan perangkat secara keseluruhan tetap tersedia. Uji ini tidak mengukur apakah jendela selalu berada di depan program sistem operasi lain.

| Uji otomatis tambahan | Hasil | Metode |
|---|---|---|
| TEST-097 | Lulus | Simulasi pemeriksaan menu Start untuk nama cocok, tidak cocok, perintah tidak tersedia dan hasil tak dikenal. Tidak ada desktop Windows dalam uji otomatis. |
| TEST-098 | Lulus | Peluncuran dari URL awal harus disertai mode mandiri dan navigasi baru. Tab biasa, muat ulang dan riwayat tidak membuat catatan peluncuran baru. |
| TEST-099 | Lulus | Web Install simulasi. Pembatalan dan identitas manifes berbeda tidak dicatat sebagai pemasangan. |
| TEST-100 | Lulus | PiP tidak tersedia, izin ditolak atau janji API selesai tanpa video aktif. Tidak ada durasi pemutaran palsu. |
| TEST-101 | Lulus | Pemutaran simulasi mengabaikan lompatan waktu dan mengembalikan pemutar saat keluar dari PiP video. |
| TEST-102 | Lulus | Pemindahan satu elemen video ke dokumen lain dan pengembalian saat menerima pagehide. |
| TEST-103 | Lulus | Pemutaran berulang otomatis pada contoh uji terpisah dari pilihan film biasa. |

TEST-095 juga memeriksa bahwa peristiwa appinstalled buatan diabaikan. TEST-091 dan TEST-092 mencakup URL awal `?source=launcher` dan pemulihan cache. Hasil simulasi tidak menutup UI-42. Ikuti [langkah uji perangkat](../README.md#menuntaskan-uji-ikon-di-windows) untuk memeriksa nama di menu aplikasi, membuka Sphere dari ikon ketika server berhenti dan melihat tugas contoh yang sama.


## Versi 0.5.3

21 Desember 2026 · Pemeriksaan lokal di Linux dan simulasi DOM · UI-42 tetap terbuka

| Uji | Hasil | Bukti dan batas |
|---|---|---|
| TEST-104 | Lulus | Server Node sementara. Halaman uji memuat penanda sesi dan memakai no-store. URL awal, halaman luring dan aset HTML normal tetap identik dengan bundel. |
| TEST-105 | Lulus | Data sintetis. Periksa platform, urutan waktu, batas 30 menit, nama di Start, label salah, kosong atau cocok, entri baru dan pemasangan yang sudah ada. |
| TEST-106 | Lulus | Simulasi DOM dan IndexedDB. Sesi yang cocok memunculkan label. Penanda kedaluwarsa diabaikan. Instruksi menghentikan server tidak muncul lagi pada peluncuran luring yang berhasil. |
| TEST-107 | Lulus | Tab biasa, muat ulang dan sumber jaringan tidak mengeluarkan label luring. |
| TEST-108 | Lulus | Penanda hanya muncul di halaman uji. Sinyal pemasangan buatan tidak menaikkan status menjadi pemasangan baru. |
| CLI | Sesuai harapan | Dalam simulasi terminal Linux dengan server pengganti, label kosong menghasilkan BELUM_TERVERIFIKASI. Tidak ada laporan perangkat contoh di paket. |
| UI-42 | Belum terverifikasi | Tidak ada akses ke Windows maupun menu Start. Pengujian otomatis belum membuktikan bahwa Windows memasang aplikasi dan pengguna membukanya dari ikon. |

[Ikuti prosedur Windows](../README.md#menuntaskan-uji-ikon-di-windows). Satu laporan per sesi. Bila pencarian Start tidak tersedia atau Chrome tidak memberikan sinyal pemasangan, lihat keterbatasan pada tabel hasil. Tidak ada tindakan mencopot aplikasi atau menghapus profil.

## Versi 0.6.0

23 Desember 2026 · Pemeriksaan antarmuka ruang chat di Chrome dan DOM simulasi

| Kode | Hasil | Pengamatan |
|---|---|---|
| UI-47 | Lulus | Tampilan komputer 1.363 × 936. Dengan profil contoh, tombol balas membuka draf berisi kutipan. Tombol kirim menambahkan pesan di kanan, mempertahankan kutipan dan mengosongkan kolom. |
| UI-48 | Lulus | Pencarian desain menyaring daftar. Kanal yang dipilih menampilkan Pesan, Topik, Berkas dan Sematan. Menu + menampilkan lima pilihan. Bertemu membuka formulir yang dapat dibatalkan. |
| UI-49 | Lulus | Simulasi 320 × 640, 375 × 777 dan 428 × 808. Judul, tombol telepon dan video, gelembung, penulis pesan dan kelima tombol bawah tampil dalam lebar layar. Di layar 375 px menu mengaburkan pesan di belakangnya dan memperlihatkan semburat biru. Di layar 320 px panah kembali membuka daftar. |
| UI-50 | Lulus | Di layar 320 px, menggulir ke atas memunculkan tombol Ke pesan terbaru. Setelah diaktifkan, tombol itu kembali tersembunyi. |
| TEST-109 | Lulus | Menu, fokus, tombol panah, Escape, filter dan pencarian percakapan. |
| TEST-110 | Lulus | Kutipan, kirim, sorot pesan asal dan hilangkan isi kutipan setelah penghapusan. |
| TEST-111 | Lulus | Pemisahan draf kutipan antara kanal dan utas. Operasi lintas ruang ditolak. |
| TEST-112 | Lulus | Pembacaan berkas ICS, judul dengan koma, tempat, durasi dan jumlah pesan yang tetap saat menyiapkan undangan. |
| TEST-113 | Lulus | Daftar ponsel, panel detail, pemutar audio serta keterangan panggilan simulasi. |
| TEST-114 | Lulus | Pemeriksaan jenis dan atribut masukan file, GIF, kamera dan foto dengan pemilih simulasi. |
| TEST-115 | Lulus | Mikrofon tidak tersedia, pembatalan, pelepasan perangkat dan lampiran draf dengan perekam simulasi. |

Uji ukuran layar menggunakan bingkai pratinjau sementara. Bingkai tersebut tidak disertakan dalam aplikasi. Uji ini belum mencakup perangkat sentuh fisik, izin kamera atau mikrofon nyata, kualitas suara maupun papan ketik sistem. Instalasi Windows UI-42 tetap belum terverifikasi. Hasil PiP dan layanan pihak ketiga di atas berasal dari putaran sebelumnya.

## Versi 0.6.1

23 Desember 2026 · Percakapan dan tindak lanjut pribadi

| Kode | Hasil | Pengamatan |
|---|---|---|
| UI-51 | Lulus | Chrome, ponsel simulasi. Di 375 × 794, menu kaca menampilkan empat pilihan media dan tiga tindakan kerja. Di 320 × 640, daftar, pencarian, filter dan navigasi ruang kerja terlihat. Di 428 × 840, kutipan ada di dalam balasan dan kolom tulis mengambang. |
| UI-52 | Lulus | Di profil contoh, pilih pesan, ubah judul tugas dan simpan. Penanda muncul pada pesan sumber. Daftar tugas ruang menampilkan satu tugas belum selesai. |
| UI-53 | Lulus | Pada 1.363 × 936, daftar dan percakapan berdampingan. Tugas yang dibuat lewat simulasi ponsel terhubung ke pesan yang sama. Menu lampiran dapat dibuka. |
| TEST-116 | Lulus | Filter pesan, buat tugas pribadi, periksa tenggat, draf, ruang aktif dan jumlah pesan yang tetap. |
| TEST-117 | Lulus | Tugas dari sumber sama tidak diduplikasi. Uji selesai, isolasi ruang, sampah dan pemulihan. |
| TEST-118 | Lulus | Navigasi, kutipan, kelompok menu dan pilihan simulasi suara atau video. |
| TEST-119 | Lulus | Setelah menambah penanda, uji DOM memastikan tampilan tetap di akhir bila sebelumnya membaca pesan terbaru dan tetap di posisi lama saat menelusuri riwayat. |

Pemeriksaan browser menemukan pergeseran pesan terakhir saat penanda tugas ditambahkan. Perbaikannya diperiksa dengan simulasi dimensi gulir pada TEST-119. Pemeriksaan ini tidak menguji perangkat fisik atau layanan eksternal. Kode UI-47 sampai UI-50 mencatat antarmuka versi 0.6.0.

## Versi 0.6.2

23 Desember 2026 · MRDN (Meridian) di platform Sphere 360°

TEST-120 lulus. Pemeriksaan hasil pembuatan aplikasi mencakup nama tab, identitas pada navigasi, jendela video, nama aplikasi terpasang pada manifes, ID, titik masuk, cakupan dan pengenal penyimpanan lama. TEST-097 memeriksa kueri menu Start untuk nama MRDN dengan simulasi. Perubahan nama pada instalasi Windows lama belum diverifikasi. Catatan uji versi sebelumnya mempertahankan nama yang terlihat waktu pengujian.

## Versi 0.7.0

23 Desember 2026 · Liquid Glass di seluruh modul MRDN

| ID | Hasil | Cakupan |
| --- | --- | --- |
| TEST-121 | Lulus | Palet bersama, latar solid dokumen, aturan aksesibilitas, warna awal manifes dan penyertaan CSS lokal di HTML. |
| TEST-122 | Lulus | DOM simulasi dengan tema gelap pada 16 halaman utama dan tiga jenis editor. Status navigasi dan tab dokumen diperiksa setelah berpindah. |
| TEST-123 | Lulus | Aksen kustom sangat terang dan gelap, tema sumber, warna peramban dan pemulihan palet saat berpindah tema. |
| TEST-124 | Lulus | Simulasi tab Waktu terpotong. Bilah bergeser tanpa memindahkan posisi baca dan tetap diam saat tab terlihat penuh. |
| UI-54 | Lulus | Chrome desktop. Agenda, Kotak masuk, formulir pengaturan dan Semua alat. Beralih ke Gelap lalu kembali ke Terang pada profil contoh. |
| UI-55 | Lulus | Lebar simulasi 320, 375 dan 428 piksel. Tugas, kalender, daftar modul, dialog, dokumen, editor teks dan pembuka berkas dalam tema terang. |
| UI-56 | Lulus | Tema gelap di ukuran simulasi. Penunjuk Waktu dan Proyek tampil penuh setelah dipilih pada 320 piksel. Pemeriksaan tambahan mencakup Catatan, Kebiasaan, Cuaca serta ilustrasi Hari ini. |
| UI-57 | Lulus | Chrome desktop. Membuka menu lampiran setelah kembali ke tema terang. Membuka Bacaan, Utas, Tersimpan, Playbook, Dokumen, lembar kerja dan presentasi. Lebar area kerja yang diukur sesuai ruang tersedia. |

Pemeriksaan visual menggunakan data contoh, dengan skenario berbeda per ukuran. Pengujian DOM tidak mengukur efek optis. Preferensi aksesibilitas diperiksa pada aturan CSS dan belum diuji pada perangkat fisik. Pengujian ini tidak mencakup pemasangan OS, layanan daring atau pengulangan PiP langsung. Status UI-42 masih terbuka.

## Versi 0.8.0

24 Desember 2026 · Beranda, dock dan navigasi MRDN

| ID | Hasil | Cakupan |
| --- | --- | --- |
| TEST-125 | Lulus | Dua belas kartu dan ikonnya, tombol rincian, pembalikan, pemilihan modul dan riwayat kembali. |
| TEST-126 | Lulus | Favorit, sematan kedelapan, penggantian saat penuh dan urutan aplikasi terakhir tanpa pengulangan di dock. |
| TEST-127 | Lulus | Pemulihan ikon, warna, urutan dan mode ikon, pemisahan profil, penolakan ID asing dan pembatasan blur. |
| TEST-128 | Lulus | Keempat pilihan kaca, ringkasan, warna aksen dan batas waktu pergantian tema di UTC serta Pontianak. |
| TEST-129 | Lulus | Pembuatan tugas bertag dan catatan dari Proyek, pemeriksaan tenggat serta isi di penyimpanan kerja. |
| TEST-130 | Lulus | Mulai, jeda dan lanjut pada timer yang sama antara launcher dan Waktu, pencatatan dengan simulasi waktu berlalu serta pembatalan sesi nol detik. |
| TEST-131 | Lulus | Filter kategori, pencarian aplikasi dan perintah, pintasan kalender bulanan dalam rincian kartu Tugas. |
| UI-58 | Lulus | Chrome desktop 1363 × 936. Pembesaran ikon dock dan label Tugas, mode ikon, balik kartu dan buka formulir personalisasi. |
| UI-59 | Lulus | Ctrl K, cari Proyek dan buka hasil. Buka Pesan dari dock. Dari Dokumen, Alt N membuka Catat cepat, lalu Ctrl Shift L kembali ke launcher setelah formulir ditutup. |
| UI-60 | Lulus | Aktifkan Gelap dan Frosted, buka Tugas, lihat profil sidebar dan kembali ke beranda. Preferensi tampil kembali saat membuka simulasi ponsel. |
| UI-61 | Lulus | Chrome dengan bingkai 320 × 640, 375 × 794 dan 428 × 840. Beranda di ketiga ukuran, Tugas di 320 dan 428, panel rincian dan pengaturan di 375, Catat cepat di 428. Kembalikan tema Terang dan Liquid. |

Pemeriksaan visual memakai profil sintetis. Setelah uji awal, lapisan blur diposisikan di belakang sidebar, tombol pada daftar tugas kecil dipindah ke baris berikutnya dan panel ponsel ditempatkan di tepi bawah. Pemeriksaan kedua mencakup ketiga perbaikan. Pemeriksaan DOM mencakup pilihan Solid dan Off. Tidak ada pengukuran fisik efek kaca atau pengujian semua kombinasi peramban dan perangkat. Uji layanan eksternal, PiP serta instalasi Windows tidak diulang dalam perubahan ini.

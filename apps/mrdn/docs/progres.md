# MRDN · Meridian 0.8.0

24 Desember 2026 · Draf untuk pengujian lokal

**162 ID fitur sumber terpetakan ke 89 kelompok kemampuan.** Ada 42 kelompok dari beberapa basis kode dan 47 dari satu basis kode. Semua 162 ID selesai dalam cakupan lokal dan memiliki skenario yang lulus. Cakupan lokal dan verifikasi perangkat dihitung terpisah.

## Identitas produk

**MRDN** adalah nama singkat **Meridian**, salah satu dari tiga produk di platform **Sphere 360°**, bersama HRZN (Horizon) dan ALTD (Altitude). Identitas ini menggantikan nama sementara Sphere pada tampilan produk. Pengaturan, data lokal dan format impor lama tetap memakai pengenal sebelumnya.

Saat menggunakan HTML mandiri, lokasi berkas dapat memengaruhi akses ke penyimpanan peramban. Simpan cadangan sebelum beralih berkas. Untuk instalasi PWA, gunakan alamat dan profil yang sama.

## Beranda dan ruang kerja

Buka **MRDN-Lokal.html** atau **dist/index.html** tanpa tautan ke halaman khusus. Beranda menampilkan agenda, sesi fokus dan cuaca tersimpan. Tombol putar memulai sesi di modul **Waktu**. Tekan judul tugas untuk melihat rinciannya. Cuaca mengikuti prakiraan yang tersimpan pada profil.

| Tujuan | Cara menggunakan |
| --- | --- |
| Membuka aplikasi | Pilih satu dari 12 aplikasi dalam mode kartu atau ikon. Saring menurut kategori, **Favorit** atau **Terakhir**. |
| Menyesuaikan kartu | Tekan **…** untuk membalik kartu. Bintang menandai favorit. Ikon pin memasang atau melepas sematan. Ikon palet mengubah warna, ikon dan posisi. Di desktop Anda juga dapat menyeret kartu. |
| Membuka fungsi langsung | Tekan **… → Rincian**. Di Tugas, misalnya, Anda dapat langsung membuka papan, kalender bulanan atau matriks prioritas. |
| Kembali ke aplikasi | Dock desktop memuat hingga delapan sematan dan dua aplikasi terakhir di luar sematan. Pada ponsel, ketuk **Aplikasi** di navigasi bawah. Dari percakapan, kembali dulu ke daftar pesan. |
| Menemukan sesuatu | Tekan **Ctrl K** atau **Cmd K**. Ketik nama aplikasi, orang, perintah atau isi pesan. Gunakan panah dan Enter untuk memilih. |
| Menambah tugas atau catatan | Pilih **Catat cepat**, tekan **Alt N** atau ketuk **+** di tengah navigasi bawah. Pekerjaan disimpan di modul tujuan dan halaman saat ini tetap terbuka. |
| Menemukan cadangan | Buka **Alat dan data** dari sidebar atau menu profil. Di sana juga ada pengaturan agenda, daftar komponen, bantuan pintasan dan status aplikasi. |

### Tampilan pribadi

Pilih **Sesuaikan** di beranda atau ikon penggeser di ujung dock. Pilih latar, aksen, intensitas blur dan ringkasan yang ingin ditampilkan. **Liquid** memberi kilau dan pembiasan pada navigasi jika didukung peramban. **Frosted** memakai kaca buram, **Solid** memakai bidang opak dan **Off** menyederhanakan navigasi serta menonaktifkan ilustrasi latar. Daftar, kartu dan formulir mempertahankan permukaan solid agar isi mudah dibaca.

Tema **Otomatis sesuai jam** memakai tampilan terang pukul 06.00–17.59 dan gelap mulai pukul 18.00 sesuai zona waktu pilihan. **Ikuti perangkat** mengikuti pengaturan sistem. Pilihan zona ini berlaku untuk jam, sapaan dan pergantian tema. Jadwal dan tenggat tetap memakai aturan kalender semula.

Susunan aplikasi, favorit, sematan dan pilihan visual disimpan di peramban per profil. **Pulihkan tata letak** mempertahankan pekerjaan, riwayat terakhir dan tema profil. MRDN mengikuti preferensi sistem untuk mengurangi transparansi dan gerakan jika didukung peramban. Halaman kerja dan cetak mempertahankan warna dokumen, media dan slide.

## Percakapan di MRDN

Buka **MRDN-Lokal.html** atau **dist/index.html**. Bila muncul pilihan profil, pilih **Ayu Lestari**. Buka **Pesan** dan pilih percakapan contoh dengan Rio. Nama, avatar dan isi pesan berasal dari data contoh MRDN. Riwayat yang tersimpan sebelumnya tetap dipakai sehingga isi percakapan dapat berbeda.

Dalam tema bawaan, aksen ungu di ruang chat menandai pesan Anda. Efek Liquid Glass dipakai di kepala percakapan, kolom tulis dan menu tindakan. Di ponsel, percakapan memakai seluruh layar.

- **Tindak lanjuti pesan.** Ketuk pesan lalu pilih **Jadikan tugas**, atau pilih **+ → Buat tugas dari pesan**. Sunting judul dan tentukan tenggat bila perlu. Tugas disimpan untuk profil aktif. Pesan asal tetap utuh dan tidak ada salinan tugas yang dikirim ke peserta lain.
- **Buka daftar tugas.** Tekan ikon centang di sebelah nama percakapan untuk melihat tugas pribadi dari ruang itu. Angka menunjukkan tugas yang masih terbuka. Pilih tugas untuk melihat isinya, menyelesaikannya atau membuka pesan sumber.
- **Balas percakapan.** Ketuk pesan di ponsel atau arahkan kursor ke pesan di komputer, lalu pilih **Balas pesan**. Kutipan menyatu dengan balasan. Ketuk kutipan untuk melihat sumbernya. Untuk diskusi terpisah, gunakan **Buka utas**.
- **Tambah lampiran.** Tombol **+** membuka Foto, Kamera, Berkas dan GIF. Di bawahnya tersedia penjadwalan pertemuan, berbagi dokumen dan pembuatan tugas. Undangan kalender satu jam disiapkan sebagai draf ICS. Periksa anggota kanal sebelum membagikan dokumen.
- **Pindah ruang.** Di ponsel, tekan tombol kembali di kiri atas. Daftar percakapan memuat pencarian serta filter Semua, Langsung dan Kanal. Tekan nama MRDN untuk membuka ruang kerja. Ikon kalender di bawah daftar membuka **Hari ini**.

Mikrofon dapat merekam hingga 60 detik dengan izin perangkat. Rekaman yang dipilih menjadi lampiran draf. Jika mikrofon tidak tersedia, pilih berkas audio. Panggilan suara dan video hanya menyimulasikan kehadiran peserta lokal. Tidak ada layanan GIF daring atau pengiriman undangan ke luar aplikasi.

**Pemeriksaan versi 0.8.0** mencakup 76 uji inti, 55 uji antarmuka otomatis dan 14 kelompok pembanding. Semuanya lulus. Tampilan diperiksa di Chrome desktop dan melalui simulasi lebar ponsel 320, 375 dan 428 piksel. Pemeriksaan visual memakai beberapa skenario per ukuran. Kamera dan mikrofon fisik belum diuji.

## Hasil uji perangkat versi sebelumnya

**Pemasangan dan pembukaan dari menu Start Windows masih menunggu bukti perangkat.** Pada 21 Desember, lingkungan uji hanya menyediakan Linux. Kelima pengujian baru memeriksa cara mencatat dan membaca hasil. Tombol dan laporan belum diuji pada desktop Windows.

Versi 0.5.3 memperbaiki petunjuk yang berulang setelah pembukaan mandiri dari cache. Penanda sementara di IndexedDB menggantikan tugas contoh pada pemeriksaan otomatis. Hasil langsung PiP dan cache berikut berasal dari Chrome pada versi 0.5.2.

| Pemeriksaan | Hasil | Pengamatan |
|---|---|---|
| PiP video | Lulus | Jendela 363 × 204. Video berjalan 8 detik dengan server aktif dan 6 detik dari cache. |
| PiP jendela | Lulus | Jendela terpisah 1083 × 781. Video berjalan 20 detik dengan server aktif dan 14 detik dari cache. |
| Kembali ke pemutar | Lulus | Tombol PiP dan penutupan langsung jendela sama-sama mengembalikan video. Posisi putar terus bertambah setelah kembali. |
| PWA luring | Lulus | Setelah server dihentikan, sumber halaman berubah dari Jaringan ke Cache lokal. Pengendali aktif, 5 dari 5 berkas tersedia dan IndexedDB terhubung. |
| Pemasangan OS dan peluncuran dari ikon | Belum terverifikasi | Pasang aplikasi menampilkan panduan peramban. Tidak ada konfirmasi pemasangan atau peluncuran mandiri. |

### Menuntaskan uji ikon di Windows

**Uji ini memerlukan Windows, Chrome atau Edge dan Node.js 22.18 atau lebih baru.** Gunakan profil peramban biasa dan selesaikan satu sesi dalam 30 menit. Jika aplikasi pernah dipasang dengan nama Sphere, periksa apakah nama MRDN sudah tampil setelah pembaruan. Untuk menguji pemasangan baru, gunakan profil uji terpisah. Tidak perlu menghapus aplikasi atau data lama.

1. Ekstrak **MRDN-Proyek-Lokal.zip** ke folder yang dapat ditulis. Jalankan **Uji-MRDN-Windows.cmd**. Biarkan terminal terbuka. Jika port 4173 sedang dipakai server MRDN sebelumnya, hentikan server uji tersebut dulu.
2. Buka [halaman uji ikon](http://127.0.0.1:4173/offline/?uji=ikon) di Chrome atau Edge pada komputer yang sama. Di **Status aplikasi**, tunggu **Aktif**, **IndexedDB**, **5 / 5** dan **Penanda uji → Tersimpan**. Gunakan **Periksa lagi** bila perlu. Jika baru memperbarui aplikasi, muat ulang sekali selagi server aktif sebelum memasang.
3. Pilih **Pasang aplikasi** di panel atau lewat menu peramban. Konfirmasikan pemasangan MRDN. Tunggu hingga namanya muncul di menu Start. Tutup semua tab dan jendela MRDN, termasuk yang otomatis terbuka setelah pemasangan.
4. Kembali ke terminal dan tekan **Enter**. Alat memeriksa nama MRDN di Start lalu menghentikan server. Setelah pesan **Server uji dihentikan** muncul, cari **MRDN** di menu **Start Windows** dan buka dari ikon itu.
5. Di **Pengaturan → Status aplikasi**, cari **Label uji Windows**. Jika membuka dari Start, salin label yang tampil di aplikasi ke terminal pengujian lalu tekan **Enter**. Jika label tidak muncul, tekan **Enter** tanpa mengetik apa pun. Jangan menebak atau mengubah label.
6. Alat menyimpan `Hasil-MRDN-Windows-<waktu>.json` di folder hasil ekstraksi. Kirim hanya berkas ini untuk pemeriksaan. Laporan menyimpan hasil, waktu, indikator Windows, status pencarian nama di Start serta kecocokan label. Tidak ada isi tugas, identitas pengguna, alamat komputer atau label mentah di dalamnya. Tidak ada pengiriman otomatis.

| Hasil dalam laporan | Cara membaca |
|---|---|
| `PEMASANGAN_DAN_BUKA_ULANG` | Label menunjukkan sinyal pemasangan peramban pada sesi yang sama, entri Start ditemukan dan aplikasi terbuka mandiri dari cache. |
| `ENTRI_BARU_DAN_BUKA_ULANG` | Nama MRDN baru terdeteksi di Start dan peluncuran mandiri teramati. Peramban tidak mengonfirmasi peristiwa pemasangan. |
| `BUKA_ULANG_SAJA` | Peluncuran ulang teramati. Belum ada bukti bahwa pemasangan baru terjadi pada sesi ini. |
| `BELUM_TERVERIFIKASI` | Salah satu syarat belum terpenuhi. Periksa Windows, menu Start, profil, batas waktu, sumber cache dan label. |

Laporan mengandalkan konfirmasi pengguna bahwa aplikasi dibuka dari ikon Start. Alat tidak merekam layar atau memantau klik sistem. Membuka HTML langsung, memuat ulang tab atau mengunjungi alamat awal secara manual tidak cukup. Alat tidak memasang aplikasi secara diam-diam.

### Mengulang uji PiP

Buka **Pengaturan → Status aplikasi → Uji video PiP**. Setelah pratinjau muncul, pilih **Picture-in-Picture**. Tunggu penghitung video bertambah lalu tekan tombol yang sama untuk kembali. Ulangi dengan **PiP jendela** bila tombol tersedia. Video contoh diputar berulang tanpa suara. Durasi pada panel menunjukkan waktu media yang terukur di dalam PiP.

## Coba tugas dan waktu

Unduh MRDN-Lokal.html lalu buka di Chrome atau Edge. Gunakan data sintetis.

1. Di **Hari ini**, ketik `Susun laporan #kerja !tinggi` lalu pilih **Tambah**. Tugas tanpa tanggal dari halaman ini akan dijadwalkan hari ini.
2. Tekan ikon putar **Catat waktu** pada tugas itu. Setelah beberapa detik, pilih **Selesaikan**. Pengaturan awal menghentikan sesi yang terhubung.
3. Segera klik **Urungkan**. Tugas aktif kembali. Buka **Laporan** lalu cari `kerja`. Durasi yang sudah tercatat tetap ada.
4. Di **Hari ini → Pengaturan agenda**, pilih **Cadangan Satu** untuk menyimpan JSON. Jika ingin mencoba **Impor JSON**, gunakan berkas contoh yang baru dibuat dan opsi gabung. ID lama akan dilewati. Hindari opsi ganti bila data lama masih diperlukan.

## Perbaikan dari hasil uji

- Artikel Kopi memuat 596.198 karakter sumber. Setelah elemen yang tidak diperlukan dibuang, tersisa 249.612 karakter yang muat dalam batas 300.000. Pemeriksaan sekarang berlangsung sebelum dan sesudah pembersihan.
- Tautan gambar yang sah dari thumb.wikimedia.org dikenali. Peramban berhasil memuat gambar pertama setelah izin aktif dan menyembunyikannya saat izin dimatikan.
- Panel status membedakan sumber jaringan, cache, mode tab, jendela mandiri dan penyimpanan sementara. Indikator sumber dipertahankan selama halaman terbuka.
- Perubahan ini memperkuat kemampuan yang telah tercatat. Jumlah ID sumber tetap sama.

## Yang masuk dari Satu

- Dua modul aktif, Tugas dan Waktu, kini terhubung ke beranda Hari ini. Pencatatan, riwayat, laporan dan pencarian memakai data profil MRDN yang sama. Pengguna dapat mematikan penghentian otomatis.
- Tujuh rencana modul dalam Satu membuka kemampuan MRDN yang sudah ada. Dokumen memakai WPS Web, Catatan memakai Iotas, Wikipedia memakai Wike, Foto memakai Loupe, Video memakai Showtime, Pembaca memakai Papers dan Cuaca memakai Weather.
- Versi 0.4.0 memuat 149 ID dalam 84 kelompok. APP14 menambah 13 ID. Delapan memperluas kelompok terdahulu. Lima kelompok baru mencakup agenda harian, penghentian otomatis, urungkan perubahan tugas, direktori modul dan aplikasi luring.
- Daftar internal Satu memuat 44 rujukan, terdiri dari 16 selesai, 9 parsial dan 19 belum diimplementasikan pada sumber. Tujuh dari 19 adalah nama modul. Kolom asal di `docs/padanan-satu.csv` mempertahankan status tersebut. Semua rujukan dihubungkan dengan ID MRDN dan tidak dijumlahkan lagi.
- Terdapat 14 basis kode unik dari 16 ZIP. Dua ZIP duplikat tetap mengacu ke APP01 dan APP02. Seluruh 75 ID yang dahulu parsial dan tiga ID yang dahulu belum ada sudah ditangani pada putaran sebelumnya dan tetap dipertahankan.

## Cakupan per aplikasi

| Sumber | ID sumber | Selesai lokal | Parsial | Belum | ID dengan uji lulus |
|---|---:|---:|---:|---:|---:|
| APP01 · Mattermost | 22 | 22 | 0 | 0 | 22 |
| APP02 · Zulip | 15 | 15 | 0 | 0 | 15 |
| APP03 · WPS Docker | 13 | 13 | 0 | 0 | 13 |
| APP04 · TickTick | 13 | 13 | 0 | 0 | 13 |
| APP05 · Valot | 9 | 9 | 0 | 0 | 9 |
| APP06 · Iotas | 9 | 9 | 0 | 0 | 9 |
| APP07 · WPS Web | 12 | 12 | 0 | 0 | 12 |
| APP08 · Papers | 7 | 7 | 0 | 0 | 7 |
| APP09 · Loupe | 6 | 6 | 0 | 0 | 6 |
| APP10 · Showtime | 7 | 7 | 0 | 0 | 7 |
| APP11 · Wike | 7 | 7 | 0 | 0 | 7 |
| APP12 · Weather | 7 | 7 | 0 | 0 | 7 |
| APP13 · Mattermost alternatif | 22 | 22 | 0 | 0 | 22 |
| APP14 · Satu | 13 | 13 | 0 | 0 | 13 |
| Jumlah | 162 | 162 | 0 | 0 | 162 |

## Bukti pengujian

| Pemeriksaan | Hasil | Bukti di dalam ZIP |
|---|---|---|
| Aturan, server, API dan berkas luring | 76 dari 76 lulus | docs/hasil-lokal.txt |
| Antarmuka hasil build pada DOM simulasi | 55 dari 55 lulus | docs/hasil-antarmuka.txt |
| Workspace versi 0.8.0 di Chrome | Launcher, kartu, navigasi, pengaturan, tema dan Catat cepat | docs/pengujian.md, UI-58 sampai UI-61 |
| Liquid Glass versi 0.7.0 di Chrome | Agenda, alat, navigasi, pesan dan editor pada ukuran terpilih | docs/pengujian.md, UI-54 sampai UI-57 |
| Pembanding dengan fungsi asal | 14 dari 14 kelompok lulus | docs/hasil-pembanding.txt |
| Satu 0.1.0 terpisah | Pemeriksaan tipe, 60 dari 60 uji dan build lulus | docs/hasil-satu.txt |
| Chrome, video dan mode luring | Kedua mode PiP dan pemulihan cache lulus. Instalasi OS masih terbuka. | docs/pengujian.md, UI-42 sampai UI-46 |
| Layanan daring, versi 0.5.1 | 8 dari 8 lulus pada putaran sebelumnya. Tidak diulang dalam uji perangkat ini. | docs/hasil-layanan.txt |
| Ruang chat di Chrome | Tampilan ponsel dan desktop, pembuatan dan penelusuran tugas pribadi lulus | docs/pengujian.md, UI-51 sampai UI-53 |
| Chromium lokal | Tambah tugas, timer, selesai, urungkan dan saring laporan lulus | docs/pengujian.md, UI-34 dan UI-35 |

Satu kasus dapat memeriksa beberapa ID. Pengujian Satu terpisah dari 131 uji MRDN. Perintah utama berupa `node scripts/build.mjs`, `node --test tests/*.test.mjs`, `node --test tests/dom/extra.mjs` dan `node tests/baseline.mjs ../audit`. Dua perintah terakhir memerlukan dependensi pengujian atau salinan kode sumber. README dan dokumen pengujian menjelaskan penyiapannya.

## Batas pemakaian

- MRDN tetap berupa draf lokal. Tidak ada akun atau data produksi. Akses profil demo terbuka di perangkat uji dan panggilan tim berupa simulasi. Izin distribusi sumber perlu ditinjau sebelum penggunaan eksternal.
- Cadangan Satu hanya mencakup tugas, waktu dan pengaturan yang didukung. Berkas HTML mandiri, PWA dan server lokal memiliki penyimpanan terpisah. Ekspor cadangan sebelum ganti mode. Gunakan data contoh saat menguji pemulihan.
- Pilihan bahasa mencakup agenda dan sebagian kontrol terkait. Bagian lainnya berbahasa Indonesia.
- Pada pengujian luring, server asal dimatikan dan koneksi langsung ditolak. Koneksi internet seluruh perangkat tidak diputus. Pengujian tidak memakai GPS pribadi, akun produksi atau layanan berbayar. Pemasangan OS dan pembukaan dari ikon belum terkonfirmasi.
- Pilihan harian Wikipedia dapat tersedia lebih lambat dari waktu setempat. Jika tidak ada judul pada edisi hari ini, MRDN memeriksa edisi sehari sebelumnya dan menampilkan tanggal daftar yang tersedia. Gambar tetap memerlukan persetujuan per sesi.
- Rincian pengujian tersedia pada docs/pengujian.md dan docs/hasil-layanan.txt di dalam ZIP. Fitur yang selesai lokal tetap dihitung terpisah dari bukti penerimaan perangkat.

## Alur lain yang dipertahankan

Buka MRDN-Lokal.html di Chrome atau Edge. Di Catatan, buka Ringkasan rapat produk dan pilih Jadikan tugas. Simpan, buka tugas itu, pilih Fokus lalu Mulai. Setelah beberapa detik, simpan waktu dan pilih Ekspor lalu Jadikan lembar kerja. Judul aktivitas ada di kolom A dan durasi dalam detik di kolom I.

| Tambahan versi 0.3 | Cara membuka | Verifikasi |
| --- | --- | --- |
| APP06-F006 · Rumus KaTeX | Catatan → Catatan baru → ketik $x^2$ → Pratinjau | Mesin, gaya dan font lokal. TEST-045 dan TEST-052. |
| APP10-F002 · Video URL | Aplikasi → Berkas → Putar URL | Video uji loopback berhasil dimuat, dilompatkan dan diubah lajunya. TEST-050 dan UI-26. LIVE-08 dan UI-40 juga memverifikasi video HTTPS. |
| APP12-F002 · Lokasi perangkat | Aplikasi → Cuaca → Lokasi saya | TEST-048 dan TEST-061 menguji konfirmasi, koordinat sintetis, penolakan izin dan pembaruan. Tidak ada lokasi nyata yang diambil. |


## Riwayat ID yang ditangani sebelum Satu

- **APP13** · APP13-F001 sampai APP13-F022. Semua ID tersedia per baris di docs/matriks-integrasi.csv.
- **Mattermost** · APP01-F003, APP01-F004, APP01-F005, APP01-F008, APP01-F009, APP01-F013, APP01-F014, APP01-F019, APP01-F020, APP01-F021
- **Zulip** · APP02-F001, APP02-F002, APP02-F009, APP02-F011, APP02-F013, APP02-F015
- **WPS Docker** · APP03-F004, APP03-F005, APP03-F007, APP03-F012, APP03-F013
- **TickTick** · APP04-F005, APP04-F006, APP04-F009, APP04-F010, APP04-F011, APP04-F012, APP04-F013
- **Valot** · APP05-F001, APP05-F002, APP05-F003, APP05-F004, APP05-F005, APP05-F006, APP05-F007, APP05-F008, APP05-F009
- **Iotas** · APP06-F003, APP06-F004, APP06-F005, APP06-F006, APP06-F007, APP06-F008, APP06-F009
- **WPS Web** · APP07-F002, APP07-F004, APP07-F005, APP07-F007, APP07-F008, APP07-F009, APP07-F011, APP07-F012
- **Papers** · APP08-F002, APP08-F003, APP08-F005, APP08-F006
- **Loupe** · APP09-F003, APP09-F004, APP09-F005, APP09-F006
- **Showtime** · APP10-F002, APP10-F004, APP10-F006, APP10-F007
- **Wike** · APP11-F001, APP11-F002, APP11-F003, APP11-F004, APP11-F005, APP11-F006, APP11-F007
- **Weather** · APP12-F001, APP12-F002, APP12-F003, APP12-F004, APP12-F005, APP12-F006, APP12-F007

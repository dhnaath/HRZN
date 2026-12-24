# MRDN · Meridian

Versi 0.8.0 · 24 Desember 2026 · Bahasa Indonesia

**Buka `dist/index.html` dengan peramban desktop modern** untuk langsung mencoba. Jika melihat kode sumber di penampil berkas, simpan HTML ke perangkat, lalu buka dengan Chrome atau Edge. Aplikasi berisi data contoh Studio Orbit. Semua nama, obrolan dan berkas contoh adalah sintetis. Jangan masukkan informasi sensitif.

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

## Mulai dari agenda

1. Di **Hari ini**, ketik `Susun laporan #kerja !tinggi` lalu pilih **Tambah**. Tugas tanpa tanggal dari halaman ini akan dijadwalkan hari ini.
2. Tekan ikon putar **Catat waktu** pada tugas itu. Setelah beberapa detik, pilih **Selesaikan**. Pengaturan awal menghentikan sesi yang terhubung.
3. Segera klik **Urungkan**. Tugas aktif kembali. Buka **Laporan** lalu cari `kerja`. Durasi yang sudah tercatat tetap ada.
4. Di **Hari ini → Pengaturan agenda**, pilih **Cadangan Satu** untuk menyimpan JSON. Jika ingin mencoba **Impor JSON**, gunakan berkas contoh yang baru dibuat dan opsi gabung. ID lama akan dilewati. Hindari opsi ganti bila data lama masih diperlukan.

**Jelajahi modul** membuka sembilan tujuan yang dirangkum dari Satu. **Ctrl K** atau **Cmd K** mencari alat, tugas, aktivitas dan pesan. Pengaturan bahasa berlaku pada agenda dan sebagian kontrol terkait. Lihat [padanan 44 rujukan Satu](docs/padanan-satu.csv) untuk memeriksa tujuan dan pengujian masing-masing.

### Pilihan penyimpanan

- HTML mandiri siap digunakan dari berkas setelah diunduh. Penyimpanan mengikuti profil dan lokasi berkas pada peramban.
- Untuk mencoba versi luring yang dapat dipasang, jalankan `node server.mjs` dari folder hasil ekstraksi lalu buka [versi luring lokal](http://127.0.0.1:4173/offline/). Tunggu pemuatan pertama. Pilih **Pengaturan agenda → Pasang aplikasi** bila peramban menyediakan opsi tersebut.
- Alamat utama server dipakai untuk simulasi beberapa sesi. Data server, PWA dan HTML mandiri tidak disinkronkan. Ekspor cadangan sebelum berpindah mode atau menggunakan berkas versi baru. Pertahankan salinan lama hingga data berhasil diverifikasi.

## Coba pembaruan kanal

1. Buka menu ruang kerja. Di samping **Kanal**, pilih **+**. Isi **Nama** dengan Riset Produk, **Alamat kanal** dengan Riset Q4, lalu centang **Kanal privat** dan pilih **Buat**.
2. Ketuk nama kanal lalu **Tambah favorit**. Buka **Pilihan kanal → Tambah anggota**. Cari @rio dan centang profil contoh itu. Anggota yang ditambahkan bisa membaca seluruh riwayat kanal.
3. Kirim pesan contoh di demo lokal. Gunakan **Ctrl K** atau **Cmd K** lalu cari `in:#riset-q4 from:@ayu`. Periksa hasilnya. Di dalam pesan, `#desain` dan `@rio` menjadi tombol.
4. Pilih **Pilihan kanal → Arsipkan kanal → Arsipkan**. Kanal akan hilang dari daftar aktif. Buka **Studio Orbit → Arsip kanal → Riset Produk → Pulihkan**. Riwayat dan favorit kembali. Hanya pemilik dapat mengarsipkan kanal selain kanal utama dan pesan langsung.

Server lokal menyediakan adaptor `/api/v4`. Gunakan `GET /api/v4/system/ping` untuk memeriksa proses. Rute data memerlukan sesi MRDN. Lihat [kontrak dan perbedaan](docs/arsitektur.md) dan `tests/last.test.mjs` untuk contoh. HTML mandiri tidak membuka layanan ini.

## Mulai dari alur gabungan

Buka **Catatan → Ringkasan rapat produk → Jadikan tugas → Simpan**. Buka judul tugas dengan progres 1/3. Pilih **Fokus → Mulai**. Setelah beberapa detik, pilih **Simpan waktu → Ekspor → Jadikan lembar kerja**. Periksa judul di A2 dan detik di I2. Menyalin catatan sama untuk kedua kali mengembalikan tugas yang sudah ada. Salinan tidak mengubah catatan awal.

- **Tugas & waktu** menyediakan empat bagian. Ketik `Periksa prototipe besok !high #studio` dan tekan Enter untuk menambah tugas. Buka Proyek untuk mengatur klien dan tarif, lalu Waktu untuk meninjau laporan.
- **Aplikasi** memuat Berkas, Bacaan dan Cuaca. Untuk mencoba impor tanpa layanan luar, gunakan contoh di `docs/contoh-artikel.json` dan `docs/contoh-prakiraan.json`. Nama kota dan waktu dalam berkas adalah data uji.
- **Alat dan data → Unduh cadangan** mengekspor data pribadi yang didukung. **Gabungkan JSON** melewati ID yang sudah ada. Buat cadangan sebelum mengimpor. Baca batas pemulihan di dokumen arsitektur.
- **Dokumen** menyediakan sembilan templat, impor dan ekspor WPS JSON, favorit dan tab. Pilih ikon tambah di samping nama lembar untuk membuat lembar berikutnya.

## Coba penambahan versi 0.3

- **Catatan → Catatan baru**. Ketik `$x^2 + y^2 = 25$` lalu pilih **Pratinjau**. Rumus diproses di perangkat oleh KaTeX.
- **Dokumen → Templat → Quarterly Pitch Deck**. Pilih **Lapisan** atau seret objek di kanvas. Pilih **Tayangkan**. Menu dokumen menawarkan JSON MRDN dan JSON WPS Web.
- **Aplikasi → Berkas → Contoh**. Pilih Grid & Type, buka Thumbnail dan halaman 4. Gunakan **Simpan di koleksi** untuk membuka ulang setelah memuat ulang halaman. Pilih Fjord Dawn untuk mencoba video tanpa jaringan.
- **Berkas lokal → Putar URL** menerima URL HTTPS langsung, atau HTTP loopback. Gunakan sumber tepercaya. Format, codec dan izin lintas asal ditentukan oleh peramban dan server media. Tautan halaman video biasa tidak otomatis menghasilkan aliran media.
- **Aplikasi → Bacaan → Wikipedia** atau **Cuaca → Cari kota** menghubungi penyedia saat diminta. Saran saat mengetik dan pemuatan gambar tambahan bersifat opsional. **Lokasi saya** memerlukan konfirmasi, izin peramban dan konteks yang mengizinkan geolokasi, misalnya localhost. Untuk memeriksa fungsi tanpa keluar dari perangkat, pilih impor contoh.
- **Pengaturan → Profil dan tampilan** memuat tema, julukan dan opsi hitungan baca. **Ruang kerja → Langganan kanal** mengatur warna dan kanal aktif.

## Coba fitur tim

1. Buka kanal **peluncuran-produk**. Klik sampul **Orbit 2.0** di percakapan. Ubah subjudul slide pertama dan tunggu indikator **Tersimpan**. Kembali ke kanal. Sampul menampilkan perubahan yang sama setelah halaman dimuat ulang.
2. Buka **Anggaran Kampanye** di Berkas. Ubah B2 dari 3 ke 4. D2 menjadi 1.600.000 dan D5 menjadi 4.200.000. Untuk melihat rumus, pilih D5.
3. Klik **Buat baru → Dokumen**, beri judul, tulis teks, pilih **Bagikan** dan gunakan kanal contoh. Buka kembali lewat pesan. Untuk menghentikan akses, buka menu dokumen dan pilih **Cabut akses**. Menghapus pesan saja tidak mencabut akses kanal.
4. Buka **Playbook**, pilih Persiapan peluncuran dan centang satu langkah. Panel kanal ikut berubah. Pada layar kecil, pilih nama kanal lalu **Detail percakapan**.
5. Tekan **Ctrl K**, lalu cari `from:rio topic:"materi presentasi" is:pinned`. Enter membuka satu pesan yang memenuhi ketiga syarat.

## Menjalankan server lokal opsional

Gunakan Node.js 22.18 atau yang lebih baru. Versi pengujian 24.24.0. Buka terminal di folder hasil ekstraksi. Pustaka tambahan sudah ada dalam paket. Tidak diperlukan instalasi paket, koneksi luar, kunci AI, ataupun Docker.

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
node server.mjs
```

Buka [http://127.0.0.1:4173](http://127.0.0.1:4173). Gunakan profil peramban berbeda untuk dua sesi. Pilih **Demo lokal** atau **Pengaturan → Ganti akun uji**. Pendaftaran hanya tersedia di server. Gunakan email sintetis dan kata sandi khusus uji. Hentikan dengan Ctrl C. Variabel PORT opsional di lingkungan proses, sesuai `.env.example`. Server tidak otomatis membaca file tersebut.

| Cara membuka | Penyimpanan | Batas penggunaan |
| --- | --- | --- |
| HTML langsung | IndexedDB untuk ruang kerja, localStorage untuk draf dan pilihan tampilan | Data mengikuti lokasi dan profil peramban. Jika penyimpanan diblokir, perubahan hanya bertahan di tab. Pemilih profil adalah simulasi. |
| Server Node | `data/studio.json` pada komputer yang menjalankan server, sesi dalam memori | Hanya di loopback. Semua profil demo dapat dipilih. Gunakan satu proses. Perubahan terhubung melalui SSE dan WebSocket. |
| PWA melalui /offline/ | IndexedDB untuk ruang kerja dan cache khusus berkas aplikasi | Kunjungi sekali dengan server aktif. Data mengikuti asal dan profil peramban. |

Ketiga mode memiliki penyimpanan terpisah. Berkas HTML tidak membawa perubahan yang dibuat pada perangkat lain. Salin atau ekspor hasil yang diperlukan sebelum membersihkan penyimpanan peramban. Data demo bukan cadangan produksi.

## Batas format dan cakupan

- Writer mengimpor teks, Markdown sebagai teks, HTML tersaring, dan mengekspor teks, HTML, atau DOC berbasis HTML. Lembar kerja mengimpor CSV dan mengekspor nilai terhitung. Presentasi dapat ditayangkan dan diekspor sebagai HTML. Format asli DOCX, XLSX dan PPTX tidak tersedia.
- PDF memakai PDF.js lokal. Jika kebijakan peramban memblokir pekerja Blob, coba mode server lokal. Gunakan dialog cetak untuk menyimpan PDF jika sistem mendukungnya. Generator Docker hanya menghasilkan teks konfigurasi.
- Kanal privat memerlukan keanggotaan. Dokumen bersama dapat disunting seluruh anggota kanal penerima. Hanya pemilik dokumen yang dapat menambah kanal penerima, mencabut akses dan menghapus dokumen.
- Server dan HTML ditujukan untuk pengujian lokal. Tidak ada koneksi ke server resmi Mattermost, Zulip, WPS, atau layanan AI. Panggilan hanya mensimulasikan peserta, seperti indikator pada sumber. Audio dan video panggilan tim tidak terhubung. Tidak ada migrasi organisasi atau penerbitan.

### Penyimpanan dan jaringan

Simpan cadangan sebelum memperbarui. Data uji 0.2 dan 0.3 tetap memakai ruang penyimpanan yang sama jika lokasi dan asal halaman sama. Koleksi media adalah salinan perangkat yang dibuat atas pilihan pengguna. Profil demo hanya memisahkan tampilan dan data aplikasi untuk pengujian. Siapa pun dengan akses ke peramban yang sama dapat berpindah profil. Jangan gunakan kredensial, data pribadi, dokumen internal atau lokasi riil selama pengujian.

Pencarian daring mengirim istilah dan bahasa ke Wikipedia atau istilah ke geocoder Open-Meteo. Prakiraan daring mengirim koordinat empat desimal dan menyimpan salinan dalam profil. Pembaruan 30 menit berlaku hanya jika diaktifkan untuk halaman Cuaca. Hapus lokasi dari daftar jika tidak diperlukan. Ekspor pribadi dapat menyertakan koordinat. Periksa isi sebelum membagikan apa pun. Generator Docker tidak menjalankan perintah. Pilihan kompatibilitas WPS lama akan mengurangi isolasi pada konfigurasi keluaran jika dipakai. Biarkan nonaktif untuk penggunaan biasa.

### Uji tambahan

Aplikasi dapat dijalankan langsung. Untuk mengulang 55 uji integrasi tambahan, siapkan paket khusus uji di folder terpisah dengan dua perintah berikut. Pemasangan awal memerlukan akses registri npm atau cache. Pengujian pembanding memakai 14 salinan sumber di luar paket, sebagaimana dijelaskan di [pengujian](docs/pengujian.md).

~~~sh
npm ci --ignore-scripts --prefix tests/dom
node --test tests/dom/extra.mjs
~~~

Setelah memasang dependensi pengujian DOM, jalankan `npm run test:live` untuk delapan pemeriksaan tambahan dengan jaringan. Perintah ini mengirim permintaan baca ke Wikipedia, Wikimedia, Open-Meteo dan video contoh di MDN. Hanya masukan publik digunakan. Pengujian ini dijalankan terpisah dari `npm test` dan tidak mengakses profil perangkat. Hasil terbaru tersedia di [hasil layanan](docs/hasil-layanan.txt).

## Peta paket

- [Inventaris](docs/inventaris.md) dan [katalog fitur](docs/katalog-fitur.md) menjelaskan asal setiap perilaku.
- [Irisan fitur](docs/irisan-fitur.md) merangkum 42 kelompok lintas basis kode dan 47 kelompok khusus.
- [Matriks CSV](docs/matriks-integrasi.csv) mengaitkan ID sumber, keputusan, kode baru, dan uji.
- [Arsitektur](docs/arsitektur.md), [antarmuka](docs/frontend.md), [pengujian](docs/pengujian.md), dan [progres](docs/progres.md) memuat batas verifikasi dan langkah lanjutan.
- `src/` memuat modul sumber, `assets/` memuat font serta lisensi dan `tests/` memuat pengujian. Jangan ikut membagikan folder `data/` yang terbentuk setelah menjalankan server.

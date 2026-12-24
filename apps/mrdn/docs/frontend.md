# Antarmuka MRDN · Meridian

MRDN adalah nama singkat produk Meridian di platform Sphere 360°. Nama tampil di daftar percakapan, navigasi ruang kerja, layar profil, tab dan manifes aplikasi. Semua label kerja tampil dalam bahasa Indonesia. Penamaan dan logo berada di src/art.mjs dan src/app.mjs. Tata letak dasar berada di src/style.css. Semua modul memakai palet dan lapisan bersama dari src/glass.css. Huruf Inter, ikon garis Lucide dan avatar ilustratif dirangkai secara lokal. Tidak ada data yang perlu dimuat dari CDN.

| Layar dan aktor | Titik masuk dan tindakan | Data dan fungsi | Saat kosong atau gagal |
| --- | --- | --- | --- |
| Kanal, anggota | Klik kanal, ubah tab pesan, topik, berkas atau sematan. Tambah pesan, format, emoji, sebutan dan lampiran. | room, message, compose, postMessage membaca channels, msgs dan docs. | Ajakan memulai percakapan, validasi isian dan ukuran. Draf teks dipisahkan per kanal, topik dan utas. |
| Panel kanan, anggota | Buka nama topik, dokumen, playbook, anggota atau balasan. | details, jump dan topicMenu. | Pada lebar 1.090 px ke bawah ketuk nama lalu pilih Detail percakapan. Tutup untuk kembali. |
| Kotak masuk, utas, tersimpan | Bilah navigasi, filter belum dibaca, sebutan, DM atau terbaru. | page, unread, follow, read, save. | Penanda kosong. Hasil mengikuti akun saat ini. |
| Pencarian | Klik kolom atau Ctrl K, ketik operator, tekan Enter. | find dan combinedSearch memakai proyeksi akses. | Tidak ada hasil. Dokumen dan playbook dicari lewat judul, pesan lewat isi, konteks dan operator. |
| Pustaka, anggota | Dokumen, Buat baru, impor, filter jenis, menu salin, ekspor, bagikan atau hapus. | page, officeAction, docBy. | Hanya pemilik mengelola izin. Validasi format dan ukuran muncul di pesan status. |
| Editor, pemilik dan anggota penerima | Judul di bilah atas, perintah simpan, bagikan dan ekspor. Teks melalui writer, tabel melalui sheetView, slide melalui deckView. | changed menunggu 550 ms sebelum flushDoc. Perubahan juga disimpan sebelum navigasi. | Tersimpan, menyimpan, gagal, atau konflik. Saat gagal, jangan tutup tab sebelum membuat salinan. |
| Playbook, anggota | Pilih kanal yang ada atau buat kanal bersama daftar baru, centang tugas dan selesaikan. | showBook, progress, makeBook, check, finish. | Daftar kosong diberi contoh langkah baku. Persentase mengikuti jumlah langkah selesai. |
| Profil, pengguna uji | Klik avatar atau roda gigi, kelola tema, kehadiran, aturan Enter, akun, tim, bantuan dan generator WPS. | session, profile, dockerDialog. | Kegagalan formulir tampil di dialog. Akun baru membutuhkan mode server. |
| PDF dan Docker | Dokumen lalu Buka PDF atau Docker WPS. | File lokal berupa Blob dan docker. | Pekerja PDF.js dapat dibatasi kebijakan peramban. Berkas tersedia selama sesi atau disalin ke koleksi bila dipilih. Generator menolak port sama dan nama tidak valid. |

Layar awal menampilkan proses membuka penyimpanan. Jika IndexedDB tidak tersedia, sesi sementara diberi label. Dialog memiliki judul, fokus, Escape, dan area galat. Tombol memiliki nama aksesibel dan gaya fokus. Gunakan Tab untuk berpindah. Shift Enter membuat baris baru. Ctrl Enter mengirim pesan. Ctrl S menyimpan dokumen. Ketik tanda tanya di luar editor untuk bantuan lain.

Bilah kiri menjadi panel geser pada lebar 760 px ke bawah. Tombol opsi pesan pada layar kecil menggantikan sejumlah kontrol saat kursor melintas. Tablet memakai panel detail melayang. Riwayat navigasi mengembalikan gulir panel utama. Pilihan sel dapat kembali ke A1. Belum ada audit pembaca layar menyeluruh.

## Layar tambahan

Semua alat dapat dibuka lewat bilah kiri. Data pribadi mengikuti profil aktif. Tindakan pribadi memakai `wact`, penyaringan antarmuka memakai `xp`. Pencarian Ctrl K mencakup tugas, catatan, kanal, pesan dan dokumen. Cari isi PDF dan artikel di dalam pembacanya. Profil, tema dan penggantian akun tetap di pengaturan bawah.

| Akses | Pekerjaan | Fungsi dan data | Keadaan dan umpan balik |
| --- | --- | --- | --- |
| Tugas & waktu → Tugas | Tambah cepat, sunting, buat dari sumber, ubah status, seret, pulihkan | taskView, taskForm, calendarBody dan tasks | Filter kosong memberi petunjuk. Tombol tugas membuka langkah dan sumber. Tanggal salah, sumber hilang atau versi lama memunculkan galat. |
| Kebiasaan | Tambah, sunting, centang dan hapus | habitView, Tick.computeStreak dan habits | Rekor berubah setelah centang. Tombol tambah tetap ada saat kosong. |
| Proyek → Waktu | Kelola klien, daftar dan tarif. Mulai, jeda, akhiri atau batalkan. Filter dan ekspor | projectView, timeForm, timeView, timeExport, timer, entries | Timer tetap terlihat di bilah atas. Durasi nol dan ekspor kosong ditolak. Dapat berjalan luring di HTML. |
| Catatan → Bacaan | Cari, tandai, pratinjau, jadikan tugas, salin ke Writer, buka tab, impor | noteView, showNote, readView, notes dan history | Catatan terkunci tidak bisa disunting. Draf lokal ditandai. Bacaan kosong menawarkan impor lokal. |
| Dokumen | Templat, bintang, tab, alat kertas, lembar jamak, statistik dan lapisan | officeTabs, sheetTabs, editor, jLayer, docs | Tab disaring ulang sesuai izin. Revisi dokumen lama ditolak. |
| Berkas lokal | Pilih atau seret berkas, ubah gambar, baca dan beri anotasi, putar video | openMedia, gallery, mountMedia, URL objek | Petunjuk saat kosong, status pembukaan, pesan format atau codec. Gambar diproses lokal. Berkas dapat dibuka kembali lewat Koleksi setelah dipilih untuk disimpan. |
| Cuaca | Impor JSON, bandingkan jam dan suhu, pilih unit, lihat rincian | weatherView, worldList dan weather | Label simulasi, impor atau Open-Meteo disertai waktu. Data rusak ditolak dan daftar kosong menawarkan impor. |

Server lokal yang putus memerlukan pemulihan koneksi sebelum penulisan berikutnya. HTML mandiri tidak memerlukan server.

## Penambahan 0.3

| Tujuan | Masuk melalui | Tindakan dan keadaan |
| --- | --- | --- |
| Obrolan | Profil dan tampilan, Ruang kerja, Format teks | communityAction mengelola saran, langganan dan pratinjau. Tab memilih saran pertama. Lampiran ditolak sebelum dikirim bila ukuran berlebih. |
| Fokus dan laporan | Tugas & waktu → Waktu | draftTime dan productAction menyimpan draf per profil. Centang beberapa entri lalu pilih Ubah pilihan. Opsi Ekspor mengikuti preferensi. |
| Rumus catatan | Catatan baru → Rumus → Pratinjau | richText memisahkan kode, Markdown dan matematika. KaTeX dibatasi dan kesalahan sintaks mempertahankan teks. |
| Dokumen | Dokumen → Templat, Rentang, Lapisan | officeImport, toWPS, applyRange dan studioAction. Seret objek atau ubah posisi lewat bidang angka. Urungkan transformasi terakhir sebelum perubahan lain. |
| Koleksi | Berkas lokal → Contoh atau Buka berkas | mediaAction dan vault membuka salinan, anotasi, pemotongan, cetak, video, audio dan subtitel. Pilih Unduh untuk hasil suntingan. Peringatan kuota menyarankan ekspor. |
| Bacaan | Bacaan → Wikipedia atau Impor artikel | goReader dan loadWiki. Pilih tautan internal untuk menavigasi tab, gunakan penanda, maju atau mundur. Galat daring tetap mengizinkan penggunaan koleksi. |
| Prakiraan | Cuaca → Cari kota, Lokasi saya, Segarkan | weatherFetch dan coordinates. Akses GPS diminta setelah konfirmasi. Bila ditolak tersedia pencarian nama kota dan impor. |

## Kolaborasi di versi 0.4.0

| Tujuan | Langkah | Hasil yang dapat dicek |
| --- | --- | --- |
| Kanal privat | Pilih + di samping Kanal, isi Nama, Alamat kanal dan centang Kanal privat. Di Pilihan kanal, pilih Tambah anggota. | Teks pencarian menyaring nama dan @akun. Konfirmasi memberi akses riwayat kepada anggota yang dipilih. |
| Favorit dan sebutan | Ketuk nama lalu Tambah favorit. Lipat atau buka Favorit. Klik nama tim. | Kanal dan DM favorit muncul sekali. Angka dengan @ menunjukkan sebutan, angka lain menunjukkan pesan biasa yang belum dibaca. Kedua hitungan bisa mencakup pesan yang sama. |
| Arsip | Pilihan kanal → Arsipkan kanal → Arsipkan. Buka nama tim → Arsip kanal → pilih kanal → Pulihkan. | Hanya pemilik melihat opsi ini. Riwayat dan favorit aktif kembali. Daftar kosong menjelaskan ketiadaan arsip. |
| Pindah cepat | Ctrl K atau Cmd K, lalu nama, @akun, #alamat, atau `from:@rio in:#peluncuran-produk`. | Panah atas dan bawah berpindah hasil, Enter membuka, Esc menutup. Klik @akun di pesan untuk membuka DM di tim asal dan #alamat untuk berpindah kanal. |
| Utas | Buka Utas → Semua, Diikuti, Belum dibaca atau Saya ikut. Pilih Balas. | Urutan aktivitas terakhir, nama peserta terakhir, jumlah peserta unik dan cuplikan pesan. Panel balasan menjaga hubungan dengan induk. |
| Salin kode | Pilih Format teks → Blok kode. Setelah ada pesan berkode, pilih Salin kode. | Teks kode tetap literal. Jika papan klip diblokir, muncul bidang terpilih untuk penyalinan manual. |

Tombol pada pesan dibuat dari simpul teks setelah sanitasi Markdown. Penulisan di blok kode dan tautan tidak diubah menjadi tombol. Pesan berturut-turut dari penulis yang sama dalam waktu kurang dari lima menit dikelompokkan selama hari dan topik masih sama.

## Alur agenda di versi 0.5.0

Beranda **Hari ini** menampilkan tanggal, progres tugas, tambah cepat dan daftar prioritas. Tugas lewat tenggat tetap terlihat. Area laporan memuat pekan berjalan dan aktivitas terakhir. Pada lebar sempit, urutan mengikuti agenda lalu laporan. Bilah samping tetap membuka kanal, dokumen dan alat pribadi.

| Tujuan | Cara membuka | Hasil |
|---|---|---|
| Tugas hari ini | `#/tugas?f=today` | Tugas hari ini dan yang terlambat |
| Waktu | `#/waktu?q=kerja` | Filter judul, proyek, klien dan tag |
| Pengaturan | `#/pengaturan` | Bahasa agenda, tema, penghentian sesi, cadangan, data contoh dan instalasi |
| Direktori | Hari ini → Jelajahi modul atau `#/modul` | Sembilan tujuan dalam aplikasi yang sama |
| Kebiasaan dan proyek | `#/kebiasaan` dan `#/proyek` | Tampilan MRDN dengan data profil aktif |

Tekan Ctrl K atau Cmd K untuk mencari tugas, riwayat waktu dan alat. Tombol Catat waktu berubah menjadi Hentikan waktu selama sesi. Urungkan tersedia selama sekitar sembilan detik setelah tindakan yang didukung. Perubahan status tidak menghapus waktu yang sudah tercatat. Pilihan bahasa mengubah agenda dan sejumlah kontrol terkait. Bagian lain tetap berbahasa Indonesia. Tombol contoh hanya menambah satu sesi berlabel [Demo] berdurasi 15 menit dan tidak ditagihkan.

## Pemeriksaan PWA pada 0.5.1

Buka **Pengaturan → Status aplikasi**. Panel menampilkan mode, penyimpanan dan status luring. Pada PWA, baca jumlah berkas, sumber halaman dan sinyal pemasangan. **Periksa lagi** memperbarui laporan tanpa mengirim data ke layanan luar. Sumber halaman tetap sama sampai halaman dibuka ulang. Jika peramban tidak memberikan tawaran instalasi, **Pasang aplikasi** menampilkan petunjuk. Status sementara berarti perubahan hanya berlaku di tab ini.

Di Bacaan, pilihan terdahulu menampilkan tanggal daftar yang dikembalikan sumber. Opsi **Tampilan → Muat gambar Wikimedia pada sesi ini** berlaku pada sesi tersebut. Cuaca mengirim nama kota setelah pencarian dan koordinat kota setelah hasil dipilih. GPS mempunyai langkah persetujuan terpisah.


## Pemeriksaan perangkat pada 0.5.2

Di panel **Status aplikasi**, bagian **Peluncuran mandiri terakhir** terpisah dari kesiapan luring. Peluncuran melalui URL awal baru memerlukan jendela mandiri dan navigasi baru. Pada Windows, jalankan `Uji-Sphere-Windows.cmd` dari folder hasil ekstraksi untuk langkah pemeriksaan Start. Catatan peluncuran terdahulu tetap bisa terlihat meski ikon sudah dihapus.

Pilih **Uji video PiP** untuk membuka contoh lokal berulang. Tombol **Picture-in-Picture** memakai mode video. **PiP jendela** muncul bila API dokumen tersedia. Status memperlihatkan ukuran, kemajuan video dan kembalinya pemutar. Pesan saat fitur tidak tersedia, ditolak atau belum siap tidak dihitung sebagai keberhasilan.


## Hasil uji Windows di 0.5.3

Pada halaman uji dari alat Windows, periksa **Penanda uji → Tersimpan**. Setelah penutupan server dan pembukaan dari Start, **Jendela mandiri dari cache** serta **Label uji Windows** muncul bila semua syarat terpenuhi. Panel tidak mengulang instruksi menghentikan server jika halaman sudah diluncurkan dari cache. Masukkan label di terminal yang sama. [Petunjuk dan arti hasil](../README.md#menuntaskan-uji-ikon-di-windows).

## Ruang chat 0.6.1

`src/chat.mjs` mengatur daftar, kepala percakapan, gelembung, kutipan dan penulis pesan. `src/chat.css` mengatur tata letak percakapan dan menggunakan palet terang serta gelap bersama sejak 0.7.0. Daftar dan percakapan berdampingan pada lebar di atas 760 piksel. Pada layar yang lebih kecil, salah satunya memenuhi layar. Tombol kiri atas kembali ke daftar. Profil, kalender, alat, notifikasi dan pengaturan ada di bagian bawah daftar. Nama kontak membuka menu percakapan. Tombol telepon menampilkan pilihan simulasi suara atau video. Ikon centang membuka daftar tugas dari ruang ini.

Tombol tambah membuka menu kaca di atas kolom. Batas tinggi mengikuti ruang yang tersedia. Panah atas atau bawah memindahkan fokus antarpilihan. Escape menutup menu dan mengembalikan fokus ke tombol tambah. Bila efek buram tidak tersedia atau pengguna meminta pengurangan transparansi, menu memakai latar solid. Preferensi pengurangan gerak menonaktifkan animasi menu.

Ketuk gelembung untuk pilihan di ponsel. Geser ke kanan untuk membuat kutipan atau gunakan tombol Balas pesan di komputer. Ketuk kutipan untuk melihat pesan asal. Pilihan Buka utas tetap tersedia. Saat ada teks atau lampiran, tombol kirim menggantikan mikrofon. Tombol turun muncul saat posisi baca berjarak sedikitnya 70 piksel dari akhir.

## Liquid Glass 0.7.0

| Area | Perlakuan visual |
| --- | --- |
| Masuk, navigasi utama, profil, pencarian dan pengaturan | Panel transparan, tepi terang dan latar buram untuk memisahkan kontrol dari isi. |
| Hari ini, Tugas, Waktu, Kebiasaan dan Proyek | Kalender, papan, pengukur waktu, ringkasan dan daftar memiliki permukaan terang atau gelap. Tab aktif mengikuti pilihan pengguna. |
| Pesan, Kotak masuk, Utas dan Tersimpan | Palet ruang kerja turut mengatur pesan keluar, menu dan pilihan tab. Bentuk gelembung, kutipan dan akses tugas tetap mengikuti ruang chat. |
| Dokumen dan Playbook | Daftar berkas, kartu progres dan bilah alat memakai palet yang sama. Kertas, lembar kerja dan slide memiliki warna isi sendiri. |
| Catatan, Bacaan dan Cuaca | Editor teks serta bacaan memakai latar solid. Mode sepia dan malam tetap tersedia. Panel prakiraan dan kartu koleksi memakai warna tema. |
| Berkas lokal | Tombol, area buka berkas dan status video menggunakan tema bersama. Gambar, video dan halaman PDF tidak diberi filter warna. |

Pilih **Pengaturan → Pengaturan agenda** lalu coba Terang, Gelap atau Ikuti perangkat. Pada tema kustom, MRDN menyesuaikan kecerahan aksen tampilan agar label tombol tetap terbaca. Nilai aksen di cadangan tidak berubah. Pada layar sempit, pengguna tetap bisa menggeser deretan tab secara horizontal.

## Ruang kerja 0.8.0

Layar awal menyatukan aplikasi, agenda, waktu dan prakiraan tersimpan. Nama, tugas, status sesi serta jumlah pesan mengikuti data profil yang sedang digunakan. Beranda tidak mengunduh cuaca saat dibuka.

| Elemen | Desktop | Ponsel hingga 760 piksel |
| --- | --- | --- |
| Navigasi | Header kaca, sidebar yang bisa diringkas, dock dengan label dan pembesaran ikon | Header ringkas, sidebar sementara, navigasi bawah dan tombol + |
| Ringkasan | Satu baris berisi hingga tiga kartu | Geser horizontal untuk berpindah antar-ringkasan |
| Aplikasi | Tiga atau empat kolom kartu, empat atau enam kolom ikon | Dua kolom kartu atau tiga kolom ikon |
| Pengaturan dan rincian | Panel kanan | Panel dari bawah dengan konten yang bisa digulir |
| Isi kerja | Kartu, tabel, daftar, kalender dan editor sesuai modul | Tab bergulir dan fokus pada satu area. Percakapan dibuka penuh. |

Gunakan **Ctrl Shift L** untuk menuju beranda, **Ctrl K** untuk mencari dan **Alt N** untuk mencatat. Label tombol menjelaskan aksinya dan dapat digunakan jika peramban menangkap pintasan. Escape menutup pilihan kartu. Sisi kartu yang tersembunyi memakai atribut `inert`. Untuk mengubah urutan tanpa menyeret, gunakan pemilih posisi di ikon palet.

MRDN memakai Inter dan ikon garis lokal. Identitas ikon tetap mengikuti pilihan pengguna pada kartu dan dock. Warna aksi mempertimbangkan kontras teks terhadap latar. Istilah Liquid merujuk pada efek visual web yang menggabungkan pantulan, blur, saturasi dan pembiasan pada peramban pendukung. Hasilnya bisa berbeda menurut peramban dan perangkat.

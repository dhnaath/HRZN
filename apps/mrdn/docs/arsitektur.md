# Arsitektur dan kontrak lokal

## Keputusan

Tiga aplikasi pertama menggunakan model yang berbeda. APP01 memakai kanal dan akar utas, APP02 memakai kanal dan teks topik, sedangkan APP03 menaruh isi kantor di satu kunci penyimpanan peramban. Tidak ada induk yang ditunjuk. Sphere menggabungkan operasi domain dalam JavaScript yang dijalankan sama persis di server dan di peramban. Pilihan ini memungkinkan satu HTML mandiri sekaligus mode Node. Dua server asal yang sama-sama memakai port 3000 tidak perlu dioperasikan berdampingan. Perbedaannya adalah API baru dan pekerjaan adaptasi, termasuk pengujian ulang perilaku yang tidak terikat ke UI lama.

```mermaid
flowchart TD
    UI["Navigasi dan editor"] --> Client["Perintah dan sesi"]
    Client --> Offline["Transaksi IndexedDB"]
    Client --> HTTP["Server Node lokal"]
    Offline --> Core["Aturan dan pemeriksaan akses"]
    HTTP --> Core
    Core --> Index["Indeks pesan dan penanda"]
    Core --> Docs["Dokumen dan versi"]
    UI --> Formula["Rumus dan keluaran"]
    HTTP --> Store["Berkas JSON lokal"]
    Store --> Signal["Revisi SSE dan WebSocket"]
    Signal --> Client
```

## Pemetaan dan pemilik data

| Rekaman | Pemilik dan izin | Hubungan dan pemeriksaan |
| --- | --- | --- |
| Akun dan sesi | Server lokal. Peramban mandiri hanya berganti profil contoh. | ID acak untuk akun baru, ID tetap untuk data uji. Profil hanya membawa atribut tampilan. Hash, salt dan email tidak dikirim di tampilan akun. |
| Tim, kanal, DM | Pemilik memilih anggota privat. Semua anggota tim menerima kanal umum. DM hanya untuk peserta. | Sesi menghasilkan cakupan tim dan kanal sebelum operasi. Ruang kerja memfilter bilah kanal. Pencarian memakai cakupan akses. Kotak masuk serta dokumen bersama dapat dibatasi ke tim aktif. |
| Pesan, topik, utas | Anggota melihat, menanggapi dan menyematkan. Penulis atau admin contoh mengubah atau menghapus dalam lingkup aksesnya. | c menunjuk kanal, root menunjuk pesan utama di kanal yang sama, topic berupa teks, waktu disimpan dalam milidetik. Penghapusan menandai akar dan balasan dengan waktu serta pelaku. Data tetap ada di simpanan dan hilang dari proyeksi. |
| Preferensi | Pribadi per profil. | read, saved, follow, stars, muted dan policies. Kunci kebijakan merupakan pasangan kanal dan nama topik dalam huruf kecil. Data yang tak lagi diizinkan disaring sebelum tampil. |
| Dokumen | Pembuat mengelola kanal penerima dan penghapusan. Semua anggota kanal penerima dapat mengubah isi yang sama. | owner, to, version, title, updatedAt dan tepat satu jenis isi. Versi meningkat tiap penyimpanan. Mencabut kanal menghilangkan tautan di seluruh pesan kanal itu. Akses lain yang sah tetap ada. Salinan atau unduhan yang sudah disimpan tidak dapat ditarik kembali. |
| Lampiran | Mengikuti akses pesan. | Maksimal sepuluh lampiran data URL, 5 MiB per berkas dan 10 MiB per pesan. Operasi besar akan menambah ukuran setiap salinan status lokal. |
| Playbook | Terikat anggota kanal, mencatat pembuat dan pengguna yang mencentang langkah. | Satu pembuatan menghasilkan daftar dan pesan terhubung. Selesai dan dibuka kembali diperbolehkan terlepas dari jumlah centang. |

## Kontrak yang ditemukan dan pengganti

APP01 memiliki REST di `/api/v4` disertai WebSocket. APP02 memiliki REST di `/api/v1` dan SSE. Keduanya menyimpan riwayat di memori. APP03 memanggil fungsi lokal. Endpoint baru di bawah khusus aplikasi ini, tanpa klaim kompatibilitas klien lama.

| Operasi baru | Masukan | Keluaran dan kegagalan |
| --- | --- | --- |
| POST /api/session | mode demo dan id sintetis, register dengan login, email dan kata sandi uji, login, atau logout | Cookie sesi HttpOnly, SameSite Strict dan objek view. Sesi server berakhir saat proses dihentikan. |
| GET /api/view | Cookie | view berisi rev, me, teams, users, channels, msgs, docs dan books yang diizinkan. |
| POST /api/action | JSON berisi key unik, actor dari klien, op dan argumen operasi | result serta view terbaru. Sesi menentukan pelaksana. Jika actor dikirim, nilainya harus sama. 401 tanpa sesi, 400 jika isian, versi atau akses operasi tidak sesuai. Tidak ada penulisan saat gagal validasi. |
| GET /api/events dan POST /api/typing | Sesi, ID kanal untuk typing | Pemberitahuan revisi tanpa isi pesan. Indikator mengetik dibatasi ke anggota. Perubahan memicu pembacaan ulang. |
| command dan scope dalam mode HTML | Set data peramban serta ID profil simulasi | Kontrak perintah yang sama dalam satu transaksi baca-tulis. Tab menerima sinyal revisi melalui BroadcastChannel jika tersedia. |

Contoh payload sintetis untuk membagikan presentasi contoh yang sudah ada di kanal. Gunakan satu key untuk satu niat pengiriman. Permintaan yang diulang dengan key yang sama mengembalikan hasil semula.

```json
{"key":"demo-001","actor":"rio","op":"send","c":"launch","topic":"Materi presentasi","doc":"deck","text":"Mohon ditinjau."}
```

```json
{"result":{"msg":"id-pesan-baru"},"view":{"rev":1}}
```

Keluaran di atas dipersingkat. Dokumen baru dibuat melalui op doc dengan data.kind, data.title dan objek writer, sheet atau presentation. Penyuntingan memerlukan id dan version aktif. Contoh penarikan akses oleh pemilik menggunakan `{"key":"demo-002","op":"unshare","id":"deck","c":"launch"}`. Menghapus pesan tidak mencabut izin dokumen. Perintah lain meliputi team, channel, channelEdit, dm, read, save, pin, follow, react, vote, edit, delete, move, resolve, policy, call, profile, book, check, finish, dan deleteDoc.

## Konflik dan pemulihan

| Kasus | Perilaku sumber | Keputusan dan uji |
| --- | --- | --- |
| Satu pesan dan tiga balasan | APP01 mengaitkan akar. APP02 mengelompokkan semua pesan bertopik sama. | Simpan kedua dimensi. Satu utas tidak boleh terpecah antarprivasi. TEST-005 dan TEST-007. |
| Dua orang yang sama memulai DM dengan urutan terbalik | APP01 memakai pasangan terurut. APP02 mendukung sekumpulan ID numerik. | Normalisasi himpunan string stabil dalam tim. TEST-003. |
| Mengedit dokumen setelah anggota lain menyimpan | APP03 menimpa daftar lokal tanpa nomor revisi. | Tolak versi usang dan tawarkan penyimpanan salinan pribadi. TEST-011 menguji penolakan, bukan tampilan dialog konflik. |
| Pesan lama dikirim ulang | Objek baru dapat muncul di sumber. | Kunci dibatasi pengguna dan disimpan untuk 512 operasi terakhir secara global. Hanya pengiriman dengan kunci yang sama dalam jendela itu yang terdeduplikasi. TEST-011 dan TEST-016. |
| Topik dibaca, lalu pengguna menandai satu pesan belum dibaca | APP01 membandingkan waktu kanal. APP02 menyimpan ID dan bisa menandai rentang. | Gunakan ID untuk granularitas dan dukung satu pesan, rentang atau seluruh lingkup. Bila dipilih, aturan waktu pesan utama diterapkan juga. TEST-007. |
| Akses kanal dicabut | Kedua kode sumber mengandalkan sebagian penyaringan tampilan. | Semua pembacaan server melewati scope, termasuk bahan indeks, lampiran dan dokumen. Akun demo bukan sarana autentikasi privat. TEST-002, TEST-006 dan TEST-011. |

Server menulis salinan ke berkas sementara kemudian melakukan rename dalam satu proses. Saat jaringan lokal terputus tidak ada antrean tulis otomatis. Draf teks tetap tersedia jika localStorage aktif. Sambungkan kembali dan muat ulang sesudah memeriksa status simpan. Jangan mengulangi klik tanpa memeriksa riwayat. Sesi demo dapat dipilih siapa saja pada komputer yang sama.

## Batas migrasi

Tidak ada data pengguna yang dipindahkan. Jika kelak diberi salinan berizin, petakan ID sebagai pasangan asal dan ID asli, cocokkan identitas secara eksplisit, normalisasi detik APP02 ke milidetik, pertahankan relasi akar, topik, anggota, lampiran, dan dokumen. Catat nilai null yang tidak memiliki padanan. Validasi jumlah, duplikasi, relasi terputus, akses, isi contoh, dan pemulihan sebelum mengganti sistem apa pun.

Untuk memulihkan salinan uji server, hentikan proses, simpan salinan terpisah dari data/studio.json, pulihkan salinan terdahulu yang cocok ke lokasi itu dan mulai ulang. Jangan menimpa satu-satunya salinan. Restart dengan berkas yang sama telah diuji. Restore cadangan lintas versi, beban produksi, audit kepatuhan, adopsi lintas departemen, biaya, retensi dan rollback sistem organisasi belum diuji. Jangan menghentikan sistem lama berdasarkan hasil ini.

## Integrasi APP04–APP12

Penyimpanan per profil menggunakan `pref.work2`. Aplikasi memproyeksikannya sebagai `me.work`. Versi 0.1 tanpa ruas ini memperoleh koleksi awal saat dibuka. Data percobaan dari format pribadi sementara tetap terpisah. Tim, dokumen dan pesan versi 0.1 mempertahankan ID semula. Tugas, catatan dan waktu mengikuti akun, sehingga pindah tim dalam akun yang sama tidak menyembunyikannya. Sesi demo mudah diganti dan hanya sesuai untuk evaluasi sintetis.

| Dari dan ke | Aturan yang dipertahankan | Adaptasi dan risiko |
| --- | --- | --- |
| Pesan, playbook, catatan atau dokumen → tugas | Periksa cakupan sumber sebelum menyalin judul dan langkah. Satu rujukan per sumber dan profil. Mengulang memulihkan tugas di sampah bila ada. | Penyalinan sekali. Tautan balik memeriksa akses terkini. Setelah akses dicabut, judul yang telanjur disalin tetap tersimpan sebagai data pribadi. |
| Tugas → fokus → laporan | Satu sesi aktif. Jeda menghentikan akumulasi. Durasi dibatasi panjang sesi atau 24 jam. Hanya fokus penuh menambah hitungan sesi. | Simpan waktu untuk mengakhiri. Tidak ada alarm sistem. Kalender waktu memakai waktu efektif tanpa jeda. Tarif dipotret per entri, jumlah dipisahkan per mata uang. Lembar hasil ekspor merupakan salinan. |
| Catatan → pembaca atau Writer | Kunci mencegah sunting isi dan perubahan centang. HTML dibersihkan melalui daftar izin. | Bacaan mengacu ke catatan. Writer menerima salinan konten. Draf lokal dibedakan per profil dan ID catatan, satu slot untuk catatan baru. |
| WPS Web → editor bersama | Dokumen WPS tunggal diterjemahkan ke jenis Sphere. Satu lembar aktif dan daftar lembar lain dikemas dalam satu revisi. | Nilai dan gaya dipisahkan. APP03 menangani fungsi bersama termasuk CONCAT. APP07 menangani SUMIF, POWER dan fungsi tambahannya. Sisip dan urut memindahkan gaya tanpa menulis ulang alamat rumus. Pilihan mesin per lembar mempertahankan aturan kedua sumber. Ekspor JSON menawarkan model Sphere dan WPS Web. |
| Koleksi berkas → penampil | Gunakan berkas dipilih sendiri atau lampiran yang masih terlihat. Tanda halaman, anotasi, dan posisi putar disimpan per profil, nama dan ukuran. | Dua berkas bernama sama dengan panjang sama dapat memakai penanda yang sama. Perubahan gambar ada dalam memori, unduh sebelum menutup. Perangkat menentukan codec, akses salin dan cetak. |
| MediaWiki dan Open-Meteo → koleksi | Impor respons JSON, validasi bentuk, batasi ukuran dan simpan per profil. | Kolom waktu artikel dan prakiraan berasal dari salinan. Salinan prakiraan bernama sama memperbarui lokasi. Kolom cuaca tambahan yang kosong bisa memakai nilai baku asal. Pencarian dan pemuatan dari penyedia bersifat opsional. GPS memerlukan persetujuan. |

### Operasi dan pemulihan

`POST /api/action` memakai `op=work` dengan `action`, `rev`, `data` dan ID opsional. Identitas berasal dari sesi. Contoh masukan untuk profil dengan revisi awal nol dapat diuji melalui modul inti.

```json
{"op":"work","action":"task","rev":0,"key":"contoh-uji-1","data":{"title":"Periksa berkas","priority":3,"tags":["uji"]}}
```

`command` memeriksa pengulangan kunci dan `changeWork` memeriksa revisi pribadi. Salinan sementara menggantikan profil setelah validasi berhasil. Balasan berisi ID hasil dan proyeksi baru. Revisi usang ditolak. Muat ulang, bandingkan keadaan terbaru dan masukkan kembali perubahan yang belum disimpan. Pembaruan dari tab lain bisa mengubah versi saat formulir terbuka. Konflik isi formulir yang tidak tersimpan belum dapat digabung otomatis.

Batas koleksi pribadi sekitar enam juta karakter JSON. Berkas cadangan Sphere berisi tugas, daftar, tag, catatan, proyek, klien, entri selesai, kebiasaan, interval dan prakiraan impor. Pemulihan menggabungkan berdasarkan ID dan tidak menyatukan pengguna dari nama yang sama. Tautan tugas ke sumber, sesi berjalan, tema profil tim, draf, lampiran, penanda pemutar dan data tim tidak dipulihkan melalui JSON pribadi. Gunakan salinan server untuk pemulihan ruang uji penuh. Identitas demo di mesin lain bisa bertabrakan saat digabung.

Impor lama menerima struktur TickTick dengan tasks, lists dan habits, Valot 0.9.4 dengan entri, data proyek dan pengaturan opsional, dan Iotas dalam bentuk larik atau objek notes. ID lama diberi awalan sumber. Impor WPS melalui Dokumen membuat dokumen baru setiap kali. Ekspor JSON laporan memuat entri tersaring serta kamus Valot. Gunakan cadangan Sphere untuk pemulihan koleksi pribadi yang lebih luas. Pemulihan riwayat lintas vendor dan kompatibilitas semua versi belum teruji.

### Sebelum penerapan organisasi

Pertahankan sistem asal selama satu siklus uji dengan satu departemen, pekerja lapangan dan mitra yang relevan. Cocokkan ekspor proyek dengan jumlah pesan, versi, izin dan lampiran. Uji peran mantan anggota, tamu dan pemilik, kemudian telusuri akses, lokasi data dan audit. Simulasikan batas API dan pengiriman ulang bila menambah konektor. Ukur waktu tugas, biaya paralel, dukungan, migrasi dan keluar. Uji pemulihan pada salinan terisolasi dan sepakati pemegang keputusan. Hentikan migrasi bila ada kehilangan data, akses yang salah atau alur kritis gagal. Gerbang ini belum dilalui.

## Kontrak dan keputusan versi 0.3

| Batas | Aturan implementasi | Dampak dan pemulihan |
| --- | --- | --- |
| WS /api/v4/websocket | Sesi cookie yang sama dengan HTTP lokal. Host dan Origin diperiksa. hello, revision, typing, posted, post_edited, post_deleted dan reaction_added. | Isi pesan tidak disiarkan. Peristiwa kanal terbatas pada anggota. SSE memberi sinyal revisi, lalu klien mengambil proyeksi terbaru. Bukan implementasi penuh API vendor. |
| Baca dan langganan | subscription, rangeRead dan threadRead melengkapi read. Opsi classicRead mengecualikan balasan. | Membuka kanal dan membaca utas memiliki penghitung terpisah. Berhenti berlangganan menyembunyikan kanal dan menonaktifkan hitungan di profil, tanpa mengubah keanggotaan privat. |
| Waktu dan impor | projects, clients, decor, entries, breaks, prefs dan satu timer per profil. bulk dan resetTime berjalan dalam salinan transaksi. | Timer Valot dipulihkan hanya saat slot kosong. Riwayat TickTick menggunakan awalan tick-. Tema dari sumber diterapkan saat diminta lewat impor. Riwayat tarif per entri dapat menghasilkan beberapa baris klien senama di ekspor Valot. |
| Dokumen | writer, sheet dan presentation. Gaya terpisah dari nilai. Batas 4 juta karakter per isi, 1.000 baris × 100 kolom, 200 slide. | Pilih mode Web atau Klasik per lembar. Jika urutan, referensi atau gaya penting, pertahankan JSON Sphere selama pertukaran. JSON WPS Web mengikuti struktur aplikasi sumber. Templat, margin dan lapisan tidak menyediakan format Office biner. |
| Perangkat | sphere-media-v3 untuk salinan berkas sumber atas permintaan. localStorage untuk anotasi, draf dan posisi. | Penanda dibedakan menurut profil, nama dan ukuran. Penanda URL menggunakan asal dan jalur tanpa parameter. Menutup berkas bisa diurungkan sekali. Ekspor gambar yang diedit dan PDF beranotasi sebelum membersihkan profil. |
| Artikel dan cuaca | Pemanggil di peramban. Wikipedia dan Open-Meteo memakai kredensial kosong. GPS dibulatkan ke empat desimal. Media HTTPS atau loopback memakai pemutar lokal. | Kegagalan jaringan dapat dipulihkan dengan impor JSON atau coba lagi. Opsi penyegaran berulang berlaku di sesi dan halaman aktif. Salinan prakiraan daring bisa berisi koordinat. |
| Izin lokal | Persetujuan di aplikasi sebelum permintaan lokasi. Pengguna memilih berkas atau tindakan salin dan cetak. | Profil demo dapat dipilih setiap orang yang memakai perangkat. Jangan perlakukan pemisahan profil sebagai jaminan kerahasiaan untuk organisasi. |

## Integrasi APP13 pada 0.4.0

HTML memakai model lokal yang sama di IndexedDB. Pada server, `src/v4.mjs` menerjemahkan skema rute asal menjadi operasi `command`. Keduanya melewati `scope` sebelum membaca. Server mengubah salinan data, memvalidasi hak lalu menyimpan lewat berkas sementara. `bootstrap` mengembalikan representasi terbatas. Kolom email, hash autentikasi dan pekerjaan pribadi sengaja tidak disertakan.

| Kelompok rute di bawah `/api/v4` | Perilaku di Sphere |
| --- | --- |
| GET system/ping, bootstrap, users, users/me, teams, preferences | Hanya ping tersedia tanpa sesi. Permintaan lain menggunakan cookie Sphere. Header pengguna tidak dapat menunjuk akun lain. |
| POST users/register, users/login | Nama dan email sintetis unik, kata sandi uji untuk akun baru. Pemilihan ID langsung dibatasi pada akun demo bawaan. Keluar melalui POST `/api/session` mode logout. |
| PUT users/{id}/patch, PATCH users/{id}/status, PUT preferences | Nama, jabatan, kehadiran, emoji, status, tema, kepadatan dan tiga kelompok bilah samping. Pengaturan hanya milik sesi aktif. |
| POST teams, channels, channels/direct | Nama tampilan dipisahkan dari alamat. Anggota ditetapkan eksplisit saat membuat tim. Alamat unik per tim termasuk kanal terarsip. DM dinormalisasi berdasarkan peserta dalam satu tim. |
| PUT atau DELETE channels/{id}, POST subrute members, restore | Pemilik mengatur kanal. Pengarsipan mempertahankan pesan, tautan asal dan keanggotaan. Pemilik menerima daftar ringkas untuk pemulihan. Kanal utama dan DM dilindungi. |
| POST subrute read, favorite, unfavorite, mute, unmute | Penanda baca, favorit dan bisu bersifat pribadi. Perintah eksplisit tidak membalik nilai saat diulang. Sebutan dihitung terpisah dari pesan biasa. |
| POST posts, PUT atau DELETE posts/{id}, POST pin, unpin, save, unsave, reactions, DELETE users/{id}/posts/{post}/reactions/{emoji} | Pesan biasa diperlakukan literal pada API. Penulis atau admin lokal mengubah pesan. Penyimpanan pribadi terpisah dari sematan kanal. Aksi penghapusan menyembunyikan seluruh utas bila induk dihapus. |
| GET posts/search?terms=…, POST commands/execute | Filter memakai hak baca, nama dan alamat, dengan maksimal 60 pesan terbaru. Pencarian umum antarmuka juga mencakup topik, orang dan dokumen. Perintah yang tidak dikenal menerima tanggapan pribadi. |
| WebSocket websocket, SSE `/api/events` | Pesan peristiwa berisi penunjuk objek, bukan salinan seluruh data sumber. Klien memuat ulang proyeksi menurut sesi. Sinyal mengetik mencantumkan induk yang terverifikasi. Sambung ulang bertahap hingga 20 detik dan ping tiap 25 detik. |

Gunakan JSON untuk penulisan. `GET /api/v4/system/ping` mengembalikan status OK. `POST /api/v4/channels` menerima `{"team_id":"orbit","display_name":"Riset Produk","name":"riset-q4","type":"P"}` setelah pemilihan akun uji. Kegagalan autentikasi menghasilkan HTTP 401. Kesalahan validasi atau izin operasi menghasilkan HTTP 400. Gunakan URL dasar yang dicantumkan dalam README. Contoh permintaan dan asersi lengkap ada di TEST-070 hingga TEST-072. Bentuk respons, mekanisme sesi dan cakupan peristiwa berbeda dari klien produk resmi. Adaptor ditujukan untuk sumber APP13 di lingkungan lokal. Penulisan melalui adaptor membuat kunci baru per permintaan. Gunakan kunci tetap di `/api/action` jika perlu mengulang permintaan buat tanpa membuat objek ganda.

### Kompatibilitas dan pemulihan

- Data lama tanpa alamat memakai hasil normalisasi nama. Saat disunting, alamat disimpan sebelum perubahan nama. Kolom `archivedAt` kosong berarti aktif. Kelompok navigasi lama memakai pilihan perangkat sampai pengguna menetapkan pilihan akun.
- Pengarsipan menutup daftar anggota panggilan simulasi, mengeluarkan kanal dari daftar aktif, hasil pencarian dan indeks pesan, serta menyaring buku kerja bersama. Dokumen yang memang dimiliki pengguna tetap tersedia secara pribadi. Dokumen yang dibagikan ke kanal lain tetap dapat diakses di sana. Salinan tugas pribadi sebelumnya tidak dihapus.
- Sebelum mengganti aplikasi uji server, hentikan Node dan salin seluruh folder `data` ke lokasi pribadi. Untuk kembali ke versi lama, hentikan proses, pulihkan aplikasi dan data bersamaan. Versi lama dapat menampilkan kanal terarsip karena belum memahami status baru. Gunakan profil peramban terpisah untuk membandingkan dua HTML. Ekspor pribadi tidak mencakup riwayat obrolan. Tidak ada migrasi data nyata.

## Integrasi Satu pada 0.5.0

Beranda, daftar tugas dan laporan berbagi objek pribadi yang sama. Perintah dari `src/daily.mjs` berjalan melalui `wact` dan pemeriksaan revisi di `src/work.mjs`, baik pada HTML mandiri maupun pada server loopback. Aturan pengurutan, penjumlahan, pengelompokan dan pelepasan referensi berada di `src/satu.mjs`. Tidak ada proses Satu kedua atau tampilan yang disematkan.

| Peristiwa | Dampak | Penanganan konflik |
|---|---|---|
| Catat waktu | Timer menyimpan ID dan salinan judul tugas | Mulai ulang tugas yang sama tidak membuat entri kedua. Konfirmasi diperlukan untuk beralih tugas. |
| Selesai | Jika dipilih, simpan durasi lalu tutup timer tugas terkait. Buat satu penerus untuk tugas berulang. | Sesi lain tetap berjalan. Pengaturan berlaku per profil. |
| Urungkan | Pulihkan status dan hapus penerus yang baru dibuat | Periksa revisi agar perubahan yang lebih baru tidak tertimpa. Pertahankan waktu dan biarkan timer berhenti. |
| Hapus kategori | Perbarui referensi yang terdampak | Konfirmasi sebelum mengubah daftar, tag, proyek atau klien. Pertahankan riwayat waktu dan nilai saat pencatatan. |
| Kelompok cerdas | Gabungkan judul yang dinormalisasi, proyek dan klien yang sesuai | Pisahkan mata uang dan hitung nilai per entri. Pilihan tag dapat dipakai untuk menyaring. |

### Portabilitas data

1. Pilih **Pengaturan agenda → Cadangan Satu** sebelum mengganti data. Format JSON versi 1 memuat `app`, `version`, `exportedAt`, `settings`, `tasks` dan `time`. Isinya terbatas pada agenda dan waktu. Simpan berkas secara pribadi karena judul, proyek, tarif dan klien dapat terbaca. Akhiri sesi istirahat sebelum ekspor.
2. **Impor JSON** mengenali format, menyalin keadaan profil, memetakan daftar, tugas, subtugas, klien, proyek dan sesi. Pada cadangan asal Satu, adaptor memberi awalan `tick-` dan `val-` pada ID yang relevan. Cadangan bertanda `sphereOrigin` mempertahankan ID Sphere. Rujukan tugas yang tidak ditemukan dilepas dari sesi. Judul riwayat tetap ada.
3. Gabung melewati ID yang sudah ada. Beberapa preferensi seperti bahasa dan tema dapat berubah. Pemulihan dengan ganti memerlukan konfirmasi dan terbatas pada data yang dijelaskan dalam dialog. Periksa ID sesi terbuka dan tolak konflik sebelum menulis kedua bagian. Kesalahan validasi membatalkan keseluruhan perubahan. Untuk membatalkan pemulihan yang telah dikonfirmasi, impor cadangan sebelumnya dengan opsi ganti.
4. Satu tidak mengenali semua atribut tambahan Sphere. Status jeda terperinci adalah ekstensi Sphere. Gunakan cadangan penuh Sphere untuk objek lain yang didukung. Tidak ada migrasi basis data pengguna atau sinkronisasi otomatis antarmode.

### Mode luring

Server menyediakan mode berkas statis pada `/offline/`. Setelah muat awal melalui localhost, service worker memuat ulang aset statis sesuai versi build dan membuang versi lama milik cakupan itu. Cache hanya berisi halaman, manifest dan ikon. API, berkas pribadi serta lalu lintas pihak ketiga berada di luar daftar. Halaman server utama memakai penyimpanan server. PWA memakai penyimpanan peramban. HTML mandiri tidak perlu service worker. Asal, profil atau lokasi berkas yang berbeda dapat memiliki penyimpanan terpisah.

## Perubahan pada 0.5.1

Halaman statis HTTP dan HTTPS meminta manifest di awal pemuatan. HTML yang dibuka melalui file dan halaman server utama melewati pemuatan tersebut. Saat status diminta, MessageChannel menghubungkan halaman ke pengendali luring. Pekerja hanya mengembalikan jumlah aset sesuai daftar, total yang diharapkan dan sumber navigasi milik tab peminta. Tidak ada pengiriman data pengguna. Penanda sumber navigasi dipertahankan dalam memori sampai halaman dimuat ulang. Respons yang menolak akses seperti HTTP 403 tidak diubah menjadi keberhasilan luring.

readiness.mjs membedakan empat hal, yaitu cache aplikasi, penyimpanan IndexedDB, tawaran pemasangan dari peramban dan mode tampilan. Menerima permintaan dialog tidak langsung mengonfirmasi bahwa aplikasi sudah terpasang. Status jendela mandiri atau sinyal appinstalled diperiksa terpisah.

Pembersihan Wikipedia menerima hingga dua juta karakter sumber dan membatasi hasil tersimpan pada 300.000 karakter. Struktur bagian, gambar dalam tautan dan keterangan ditata ulang agar pembaca mempertahankan isi. Gambar yang diizinkan terbatas pada jalur /wikipedia/ dari upload.wikimedia.org dan thumb.wikimedia.org melalui HTTPS tanpa kredensial. Tanpa persetujuan sesi, pembaca menampilkan teks pengganti. Daftar harian yang tidak berisi artikel dicoba sekali lagi untuk edisi sebelumnya. Tanggal daftar ditampilkan jika berbeda dari tanggal permintaan.

Pemeriksaan eksternal menggunakan data publik sementara. Cuaca dan artikel hanya bertahan bila dibuka dalam profil uji melalui antarmuka. Video streaming dan gambar eksternal tidak disimpan oleh pekerja luring. Pengujian langsung melalui CLI tidak menyimpan profil. Rincian, kegagalan dan batas peramban ada di pengujian.md.


## Perubahan pada 0.5.2

Identitas dan cakupan manifes tetap `./`. URL awal memiliki penanda `?source=launcher`. Sphere memeriksa navigasi baru dan mode mandiri sebelum menyimpan waktu peluncuran di penyimpanan lokal per jalur aplikasi. Riwayat hanya menunjukkan waktu pengamatan. Status pemasangan saat ini dihitung terpisah. Tab peramban tidak membuktikan bahwa aplikasi belum dipasang di tempat lain. Peristiwa appinstalled buatan diabaikan. Permintaan Web Install hanya menyasar aplikasi saat ini dan memeriksa identitas manifes bila tersedia.

Halaman `?uji=ikon` membuka panel status dan menandai permintaan uji selama 30 menit. Peluncuran mandiri dengan penanda yang sama dapat membuka panel secara otomatis. Untuk menampilkan hasil luring lengkap, Sphere juga memerlukan jawaban sumber cache, lima berkas siap dan IndexedDB. Pengujian tidak membuat tugas pada akun secara otomatis. Pemeriksaan nama di menu Start berjalan hanya saat pengguna menjalankan alat lokal. Yang ditampilkan hanya kecocokan, ketidakcocokan atau perlunya pemeriksaan manual.

Modul `src/pip.mjs` memeriksa elemen video aktif lewat Picture-in-Picture API atau kecocokan antara jendela Document Picture-in-Picture dan dokumen tempat video berada. Video tidak diduplikasi. Waktu dihitung saat media aktif dan waktu putar bertambah. Penutupan langsung, penekanan tombol dan perubahan tampilan membersihkan sesi. Berkas uji WebM berada dalam bundel luring. Aplikasi tidak mengirim informasi uji perangkat ke luar.


## Pemeriksaan peluncuran di 0.5.3

Alat uji menghasilkan penanda lokal enam digit untuk satu proses uji. Hanya respons `/offline/?uji=ikon` ketika alat uji berjalan yang memuat penanda. Berkas index di cache tidak memuat identitas sesi. IndexedDB menyimpan satu nilai pada kunci `sphere-device-run-v1` yang terpisah dari data ruang kerja. Penanda berikutnya menggantikan nilai lama. Aplikasi mengabaikan usia negatif atau lebih dari 30 menit. Sinyal appinstalled tepercaya pada halaman uji menandai pemasangan baru.

Panel meminta navigasi baru dari URL awal, mode mandiri, pengendali aktif, sumber cache, lima aset siap dan pembacaan penanda IndexedDB. Laporan akhir mencocokkan label yang diketik pengguna dengan sesi terminal dan pemeriksaan nama Start. Label ini merupakan alat pencocokan uji. Laporan bersifat lokal dan bergantung pada tindakan serta masukan pengguna. Laporan tidak membuktikan klik melalui pengamatan sistem operasi.

## Ruang chat 0.6.0

Operasi `send` menerima `quote` opsional berupa ID pesan yang masih bisa dibaca. Pemroses di `src/core.mjs` memeriksa kanal serta akar utas sebelum menyimpan referensi. Isi kutipan dibaca ulang dari pesan yang tersedia pada saat tampilan dibentuk. Penghapusan sumber menghilangkan isi kutipan. Balasan langsung tetap berada pada garis waktu utama. Bidang `root` khusus untuk balasan di dalam utas.

Pilihan kutipan disimpan di memori menurut kunci draf profil, kanal, topik dan utas. Teks draf mengikuti penyimpanan lokal sebelumnya. Data yang sudah tersimpan tidak menerima pesan contoh tambahan. Tanpa rute khusus, HTML membuka percakapan contoh bila tersedia. Rute agenda dan titik masuk aplikasi terpasang tetap dipertahankan.

Berkas gambar, GIF, rekaman dan undangan melewati pemeriksaan lampiran yang sama. Maksimal 10 lampiran, 5 MiB per berkas, 10 MiB per pesan. Undangan memakai waktu setempat yang dikonversi menjadi UTC dan durasi satu jam. Pengambilan gambar menggunakan atribut `capture` jika didukung. MediaRecorder memerlukan izin mikrofon dan dukungan peramban. Lampiran baru masuk ke riwayat setelah pesan dikirim.

## Tugas pribadi dari percakapan 0.6.1

Daftar tugas menyaring entri aktif profil berdasarkan referensi sumber pesan yang terlihat di ruang tersebut. Hanya tugas yang belum selesai dihitung pada tombol. Penanda di bawah pesan disusun dari data tugas pribadi saat tampilan dimuat. Tidak ada perubahan ke isi pesan atau hak akses anggota lain. Saat sumber dihapus atau tidak dapat diakses, tugas tidak ditampilkan di ruang itu. Data tugas pribadi tetap mengikuti aturan agenda.

Pembuatan memakai operasi tugas yang sudah ada dan mempertahankan kunci sumber. Jika tugas yang sama masih tersimpan, buka rincian. Jika tugas ada di sampah, minta konfirmasi sebelum pemulihan. Tidak ada migrasi data.

## Identitas produk 0.6.2

MRDN (Meridian) adalah produk, Sphere 360° adalah platform. Nama sementara Sphere tetap muncul pada kontrak penyimpanan dan catatan historis. Kunci IndexedDB, localStorage, sesi, versi format ekspor, jalur API dan identitas manifes tetap sama. Pembaruan ini tidak memindahkan penyimpanan antaralamat atau profil peramban.

## Tampilan bersama 0.7.0

`scripts/build.mjs` menyisipkan `src/glass.css` ke HTML mandiri setelah tata letak dasar dan aturan chat. Palet pada `body` mencakup dialog dan notifikasi di luar `#app`. `applyTheme` menerapkan aksen dan warna peramban dari profil aktif. `readableAccent` menghitung warna tampilan untuk teks dan tombol tanpa menulis ulang preferensi.

`render` menandai modul di `body.dataset.module`. Setelah navigasi, `revealGlassTabs` memperbarui status aksesibilitas dan menggeser hanya bilah yang menyembunyikan tab aktif. Pemburaman latar dibatasi pada lapisan yang menutupi isi. Daftar panjang memakai satu permukaan transparan untuk mengurangi pekerjaan per baris.

Manifes dan HTML memakai warna awal yang sama. Identitas PWA, jalur peluncuran, nama basis data, izin serta format berkas tidak berubah. Versi cache mengikuti hasil pembuatan HTML dan aset PWA.

## Ruang kerja pada 0.8.0

- `src/desktop.mjs` menyatukan direktori aplikasi, kartu, dock, header, ringkasan, pencarian dan Catat cepat. Kunci halaman `tools` kini menampilkan launcher. Rute `#/ruang` membuka launcher, `#/modul` mempertahankan katalog komponen. Tautan agenda PWA dan jalur pemasangan lama tetap berlaku.
- Direktori menunjuk ke halaman dan perintah yang sudah ada. Tugas, catatan dan timer memakai operasi domain yang sama dari beranda maupun modul. Catat cepat tidak memindahkan halaman. Penyegaran pengaturan di editor, ruang pesan dan pemutar menghindari pembuatan ulang konten aktif.
- `meridian:layout:1:<id profil>` menyimpan konfigurasi per profil di penyimpanan lokal peramban. Pembacaan membatasi nilai, membuang ID asing dan duplikat, serta melengkapi urutan jika ada aplikasi baru. Daftar Terakhir menyimpan ID aplikasi, tanpa judul dokumen atau isi percakapan. Preferensi ini tidak masuk cadangan pekerjaan.
- Pilihan tema disimpan di profil. Mode `schedule` memakai zona waktu pilihan pengguna atau perangkat dan diperiksa saat render serta setiap 15 detik. Nilai waktu pekerjaan dan tanggal kalender tidak dikonversi.
- `src/desktop.css` dimuat setelah `src/glass.css`. Mode navigasi mengatur transparansi dan blur dengan variabel CSS. Filter SVG lokal ditempatkan pada latar header dan dock jika mendukungnya. Konten formulir dan label berada di atas efek. Aturan cetak menyembunyikan dekorasi.

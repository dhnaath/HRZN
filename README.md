# MRDN

Gunakan Node.js 22.18 atau versi 22 yang lebih baru. Buka terminal di folder ini.

## Pratinjau

Jalankan `npm start` lalu buka http://localhost:3001/home untuk Beranda atau http://localhost:3001/ untuk launcher. Hasil build di dist sama dengan unggahan situs dan masih menggunakan alamat situs untuk tautan lintas aplikasi.

## Pengembangan lokal

Jalankan berurutan.

```
npm run setup
npm run build
npm test
npm run lint
npm start
```

Build lokal menggunakan HRZN pada port 3000 dan MRDN pada port 3001. Jalankan kedua paket untuk memakai tautan lintas platform secara lokal. Untuk mengubah alamat, tetapkan HRZN_ORIGIN dan MRDN_ORIGIN sebelum build.

Kode React bersama ada di apps/workspaces. Mode build memilih katalog produk melalui packages/product-boundaries. Token dan gaya bersama ada di packages/design-system. Studio MRDN ada di apps/mrdn dan disajikan di /studio/.

Pratinjau statis memakai data lokal atau demo. Server API produksi, data pribadi, dan kredensial tidak disertakan.

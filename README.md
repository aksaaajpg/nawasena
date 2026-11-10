# NAWASENA — Website Katalog

Website katalog untuk **NAWASENA**, kedai kopi UMKM yang menjual makanan dan minuman.
Project ini dibangun dari nol dan **tidak memakai dokumen, desain, atau kode dari versi sebelumnya**.

## Status

**Fase 1 — Wireframe HTML/CSS + hero slider + mega menu.** Semua halaman utama sudah bisa
dibuka di browser. Konten, foto, video, logo, warna, dan font masih placeholder.

## Keputusan awal

| Hal | Keputusan |
|---|---|
| Scope MVP | Katalog statis: menu, harga, foto, dan informasi kedai |
| Di luar scope | Login, panel admin, keranjang, pembayaran, reservasi |
| Tujuan | Klien nyata (UMKM) sekaligus tugas kuliah |
| Teknologi | HTML + CSS sebagai fondasi; JavaScript hanya jika dibutuhkan |
| Hosting | Belum ditentukan (kandidat: Netlify, Vercel, GitHub Pages) |
| Struktur menu | Halaman Makanan dan Minuman dipisah; `/menu` menjadi pintu masuk kategori |
| Data menu | Satu sumber data terpusat, mudah diperbarui tanpa mengubah struktur halaman |

## Alur kerja

```text
Brief → Inventaris konten → Wireframe awal → PRD ringkas → Desain visual → Coding final → QA → Deploy
```

Wireframe dan prototipe hero sudah dibuat lebih dulu. PRD ringkas versi draft sekarang ada
di `docs/05-prd.md`. Bagian target, data mitra, dan konten masih `TBD`. Prototipe sudah
diaudit terhadap PRD di `docs/06-audit-prd.md`; temuan P0/P1 menjadi acuan perbaikan
sebelum masuk coding final, supaya penambahan berikutnya tidak keluar dari scope.

## Cara melihat wireframe

Jalankan server dari folder proyek:

```sh
cd ~/nawasena
python3 -m http.server 8000
```

Lalu buka **http://localhost:8000** di browser.

Jangan membuka `index.html` langsung dengan klik dua kali. CSS dan JavaScript memakai
path absolut (`/css/style.css`), jadi harus lewat server lokal.

| URL | Halaman |
|---|---|
| `/` | Beranda |
| `/menu/` | Menu — pintu masuk kategori |
| `/menu/makanan/` | Makanan |
| `/menu/minuman/` | Minuman |
| `/tentang/` | Tentang |
| `/lokasi/` | Lokasi |

## Hero Beranda

Beranda memakai slideshow layar penuh ala Kopi Ketje: media menjadi latar belakang,
navbar transparan menumpang di atasnya, dan header berubah menjadi krem setelah halaman
digeser.

- Tiga slide: dua foto dan satu video.
- Bergeser otomatis tiap 6 detik; berhenti saat fokus masuk ke slider atau saat tombol
  jeda ditekan.
- Kontrol: titik slide, panah sebelumnya/berikutnya, tombol jeda, dan geser di layar sentuh.
- Autoplay dimatikan bila pengunjung memakai `prefers-reduced-motion`.
- Slide video saat ini hanya menampilkan poster dengan gerakan halus. File video belum ada,
  jadi baris `<source>` masih dikomentari di `index.html`.

## Navbar dan media

Navbar memakai pola lebar ala Kopi Ketje: logo di kiri, tautan tersusun horizontal
sampai tepi kanan, dan bar membentang penuh tanpa kotak container.

- **Desktop:** arahkan kursor atau klik **Menu** untuk membuka panel lebar di bawah header.
  Panel berisi tautan Makanan, Minuman, dan tiga kartu media (satu video, dua foto).
- **Mobile:** tombol bulat di kanan membuka menu layar penuh, lengkap dengan media
  yang bisa digeser menyamping.
- **Beranda saja:** header transparan dan menempel di atas hero; halaman lain memakai
  header krem solid dan announcement bar.

Area media memakai elemen `<video>` dengan poster contoh. Untuk memakai video asli:

1. Taruh file `nawasena-loop.mp4` di `assets/video/`.
2. Aktifkan baris `<source>` di slide video Beranda dan di panel mega menu.
3. Tambahkan atribut `autoplay muted loop playsinline` pada elemen `<video>`.
4. Ganti poster dengan frame pertama video.

Kalau hanya ingin memakai foto, ganti elemen `<video>` dengan `<img>` — panduan ada di
`assets/video/README.md`.

## Struktur folder

```text
nawasena/
├── index.html
├── menu/
│   ├── index.html
│   ├── makanan/
│   │   └── index.html
│   └── minuman/
│       └── index.html
├── tentang/
│   └── index.html
├── lokasi/
│   └── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── docs/
│   ├── 00-brief.md
│   ├── 01-content-checklist.md
│   ├── 02-owner-interview.md
│   ├── 03-references.md
│   ├── 04-sitemap.md
│   ├── 05-prd.md
│   └── 06-audit-prd.md
├── content/
│   ├── README.md
│   └── menu-template.csv
└── assets/
    ├── logo/
    ├── images/
    ├── fonts/
    └── video/
```

Header dan footer masih ditulis ulang di setiap halaman. Untuk versi final, bagian ini bisa
dirapikan dengan build step atau komponen agar tidak perlu mengubah banyak file sekaligus.

## Yang masih placeholder

- Logo — masih berupa wordmark teks.
- Foto — masih gradien abstrak dengan label "Contoh foto".
- Video — masih poster contoh; file video belum ada.
- Nama menu dan harga — masih "Nama menu" dan "Harga menyusul".
- Alamat, jam buka, dan kontak — masih "Menyusul".
- Warna dan font — masih sementara.
- Teks cerita dan deskripsi kategori — masih contoh.

## Langkah berikutnya

1. Lihat wireframe dan tandai bagian yang ingin diubah.
2. Isi `docs/00-brief.md` — bagian bertanda `TBD`.
3. Wawancara pemilik NAWASENA memakai `docs/02-owner-interview.md`.
4. Lengkapi `docs/01-content-checklist.md` dan `content/menu-template.csv`.
5. Pilih arah visual dari `docs/03-references.md`.
6. Ganti placeholder dengan data dan foto resmi.
7. Uji di HP, tablet, dan desktop sebelum deploy.

# NAWASENA — Website Katalog

Website katalog untuk **NAWASENA**, kedai kopi UMKM yang menjual makanan dan minuman.
Project ini dibangun dari nol dan **tidak memakai dokumen, desain, atau kode dari versi sebelumnya**.

## Status

**Fase 0 — Discovery.** Belum ada kode produksi. Yang sedang disiapkan adalah brief, data mitra, dan keputusan desain.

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
Brief → Inventaris konten → PRD → IA & wireframe → Desain visual → Coding → QA → Deploy
```

Dokumen PRD **belum dibuat**. PRD disusun setelah brief dan data mitra cukup lengkap, supaya isinya tidak berisi asumsi.

## Struktur folder

```text
nawasena/
├── README.md
├── docs/
│   ├── 00-brief.md
│   ├── 01-content-checklist.md
│   ├── 02-owner-interview.md
│   ├── 03-references.md
│   └── 04-sitemap.md
├── content/
│   ├── README.md
│   └── menu-template.csv
└── assets/
    ├── logo/
    ├── images/
    └── fonts/
```

Folder `css/`, `js/`, dan `index.html` akan dibuat setelah struktur informasi dan wireframe disetujui.

## Langkah berikutnya

1. Isi `docs/00-brief.md` — bagian bertanda `TBD`.
2. Wawancara pemilik NAWASENA memakai `docs/02-owner-interview.md`.
3. Lengkapi `docs/01-content-checklist.md` dan `content/menu-template.csv`.
4. Pilih satu arah visual dari `docs/03-references.md`.
5. Baru susun PRD v1.0.

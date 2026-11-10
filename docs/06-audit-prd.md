# Audit Prototipe terhadap PRD — NAWASENA

**Tanggal:** 10 November 2026
**Acuan:** `docs/05-prd.md` versi 0.1
**Cakupan:** 6 halaman, CSS, JavaScript, build menu, struktur konten, dan aksesibilitas dasar
**Status:** Audit selesai. Perbaikan Tahap A sudah dikerjakan, termasuk sumber data menu
(A-03) dan empty state kategori (A-14). Copy internal sudah dibersihkan dari halaman
publik, dan paket permintaan konten untuk pemilik tersedia di
`docs/07-owner-content-request.md`.

## 1. Ringkasan

Prototipe sudah cukup dekat dengan struktur dan alur yang diminta PRD. Navigasi,
hero slideshow, halaman kategori terpisah, dan layout responsif sudah ada. Semua rute
utama mengembalikan HTTP 200 dan tidak ada tautan internal yang rusak.

Setelah Tahap A, struktur dan aksesibilitas dasar sudah lebih rapi. Yang masih menahan rilis:

1. Konten dan aset asli belum ada.
2. Menu resmi belum ada; halaman kategori menampilkan empty state.
3. Bukti QA browser dan perangkat belum ada.

### Skor requirement fungsional

| Status | Jumlah | Arti |
|---|---:|---|
| Pass | 29 | Sesuai PRD |
| Partial | 4 | Ada, tetapi belum lengkap |
| Fail | 6 | Belum sesuai |
| Gap | 0 | Belum diimplementasikan |
| Opsional | 3 | Boleh menunggu |
| **Total** | **42** | |

Angka saat audit awal: 26 pass, 5 partial, 7 fail, 1 gap, 3 opsional.

### Skor non-functional requirements

| Status | Jumlah |
|---|---:|
| Pass | 3 |
| Partial | 4 |
| Fail | 1 |
| **Total** | **8** |

Angka saat audit awal: 2 pass, 4 partial, 2 fail.

## 2. Metode dan batas audit

Yang sudah dilakukan:

- Membaca ulang PRD, brief, sitemap, dan checklist konten.
- Memeriksa 6 file HTML, `css/style.css`, dan `js/main.js`.
- Memeriksa nesting HTML, tautan internal, ID duplikat, heading, alt text, dan metadata.
- Menjalankan `node --check js/main.js`.
- Menjalankan build menu dari CSV dan memeriksa hasilnya dengan `--check`.
- Memeriksa keseimbangan kurung CSS.
- Menguji semua rute dan aset utama lewat HTTP.
- Menghitung kontras beberapa pasangan warna utama.

Yang **belum** dilakukan:

- Render visual di browser. Chrome headless di mesin ini berhenti dengan exit code 134,
  jadi screenshot dan inspeksi layout belum bisa dijadikan bukti.
- Uji di HP, tablet, dan Safari asli.
- Uji pembaca layar.
- Lighthouse.
- Uji dengan konten dan foto asli.

Karena itu, temuan visual di bawah adalah temuan tingkat kode, bukan hasil render.

## 3. Yang sudah sesuai PRD

- Enam rute utama tersedia: `/`, `/menu/`, `/menu/makanan/`, `/menu/minuman/`,
  `/tentang/`, `/lokasi/`.
- Semua rute mengembalikan HTTP 200.
- Tidak ada tautan internal yang rusak.
- Setiap halaman punya `lang="id"`, satu `h1`, judul unik, dan meta description.
- Semua `<img>` punya atribut `alt`.
- Navbar lebar dengan logo kiri dan tautan kanan sudah ada.
- Mega menu berisi Makanan, Minuman, dan tiga kartu media.
- Menu mobile layar penuh dengan dialog, focus trap, dan `inert`.
- Hero Beranda: full-bleed, 2 foto + slot video, autoplay 6 detik, panah, titik,
  tombol jeda, swipe, dan dukungan `prefers-reduced-motion`.
- Header Beranda transparan di atas hero dan berubah krem setelah scroll.
- Target titik slide 44×44 px dan pinch zoom tidak diblokir di hero.
- Halaman Makanan dan Minuman terpisah, dengan switcher kategori.
- Daftar menu dibangun dari `content/menu.csv` menjadi HTML statis.
- Halaman kategori menampilkan empty state saat belum ada item.
- Tidak ada tombol beli, keranjang, checkout, login, atau reservasi.
- Tidak ada library eksternal atau pelacakan.
- Kontras teks utama berada di atas 4.5:1 pada pasangan warna yang diuji.

## 4. Temuan

Severity:

- **P0** — tidak boleh terbit sebelum diperbaiki; menyangkut konten palsu, data hilang,
  atau izin.
- **P1** — harus diperbaiki sebelum rilis; memengaruhi requirement, aksesibilitas,
  atau kepercayaan pengguna.
- **P2** — sebaiknya diperbaiki; polish, SEO, atau ketahanan jangka panjang.

**Status Tahap A (10 November 2026):** A-03, A-04, A-05, A-06, A-07, A-08, A-10,
A-13, A-14, A-17, A-18, A-19, dan A-20 sudah diperbaiki di kode. Temuan lainnya
tetap terbuka.

### A-01 — Konten dan aset asli belum ada

**Severity:** P0
**Requirement:** FR-C03, FR-C04, FR-T01, FR-T02, FR-L01–L04, NFR-07
**Bukti:**

- `menu/makanan/index.html` dan `menu/minuman/index.html` — empty state; belum ada item resmi.
- `tentang/index.html:113` — “Bagian cerita”
- `lokasi/index.html` — “Belum tersedia”
- Semua foto masih placeholder gradien.

**Dampak:** Website belum bisa dipublikasikan sebagai katalog resmi. Pengunjung akan
melihat menu dan informasi karangan atau kosong.

**Tindakan:** Kumpulkan data dari pemilik memakai `docs/01-content-checklist.md` dan
`content/menu.csv`. Jangan mengisi dengan data karangan. Setelah data diverifikasi,
jalankan `node scripts/build-menu.mjs` untuk mengisi halaman kategori.

### A-02 — File video belum ada

**Severity:** P1
**Requirement:** FR-H02
**Bukti:**

- `index.html:106–109` — `<video>` hanya punya poster; baris `<source>` dikomentari.
- `index.html:73–76` dan lima halaman lain — video mega menu juga tanpa sumber.
- `assets/video/` tidak berisi `nawasena-loop.mp4`.

**Dampak:** Slide “video” sebenarnya hanya poster dengan animasi CSS. Requirement
“satu slide video” belum terpenuhi secara media.

**Tindakan:** Minta video 5–10 detik, MP4 H.264, di bawah 5 MB. Setelah ada, aktifkan
`<source>`, tambahkan `autoplay muted loop playsinline`, dan ganti poster dengan frame
pertama. Jika video tidak tersedia, putuskan apakah slide video dihapus atau PRD diubah.

### A-03 — Data menu belum punya satu sumber

**Severity:** P1
**Requirement:** NFR-07
**Status:** Selesai — build script CSV → HTML statis.

**Bukti saat audit:**

- `menu/makanan/index.html:118–184` — 6 kartu ditulis manual.
- `menu/minuman/index.html:118–184` — 6 kartu ditulis manual.
- `index.html:200–244` — 4 kartu contoh ditulis manual lagi.
- Header dan footer juga diduplikasi di 6 halaman.

**Dampak:** Perubahan harga atau item harus diedit di beberapa tempat. Risiko data
tidak konsisten tinggi.

**Keputusan:** Opsi build script dari CSV, karena menghasilkan HTML statis tanpa
ketergantungan JavaScript saat halaman dibuka.

**Implementasi:**

- `content/menu.csv` menjadi satu sumber data menu.
- `scripts/build-menu.mjs` memvalidasi CSV, memformat harga `Rp15.000`, dan menulis
  kartu ke kedua halaman kategori di antara marker `BEGIN MENU` dan `END MENU`.
- `--check` memeriksa apakah halaman sudah sinkron dengan CSV.
- `--strict` menjadi gate rilis: gagal jika foto belum ada atau kategori kosong.
- Tanpa data, halaman menampilkan empty state; tidak ada menu contoh yang ikut terbit.

### A-04 — Bagian menu contoh di Beranda melanggar FR-H11

**Severity:** P1
**Requirement:** FR-H11
**Bukti:** `index.html:189–246` — section “Contoh tata letak / Kartu menu” dengan 4 kartu
“Nama menu” dan “Harga menyusul”.

**Dampak:** PRD menyatakan menu unggulan hanya tampil jika pemilik menentukannya.
Saat ini pengunjung melihat menu contoh yang tidak nyata.

**Tindakan:** Sembunyikan atau hapus section ini sampai pemilik menentukan 3–4 menu
unggulan. Jangan hanya mengganti judulnya.

### A-05 — Target klik titik slide terlalu kecil

**Severity:** P1
**Requirement:** NFR-02, FR-H04
**Bukti:** `css/style.css:664–682` — `.hero-dot` berukuran 34×2 px; di mobile 24×2 px.

**Dampak:** Titik slide sangat sulit diklik atau disentuh. Ini masalah usability dan
aksesibilitas yang nyata, bukan sekadar estetika.

**Tindakan:** Pertahankan garis visual 2 px, tetapi buat area tombol minimal 44×44 px
memakai padding transparan atau pseudo-element. Pastikan fokus keyboard tetap terlihat.

### A-06 — Pinch zoom terblokir di area hero

**Severity:** P1
**Requirement:** NFR-02
**Bukti:** `css/style.css:493` — `touch-action: pan-y;` pada `.hero-slider`.

**Dampak:** Pengguna tidak bisa pinch-to-zoom di area hero, padahal hero memenuhi layar
di HP. Ini berpotensi melanggar kebutuhan aksesibilitas.

**Tindakan:** Ganti menjadi `touch-action: pan-y pinch-zoom;` atau hapus properti itu
dan tangani swipe horizontal lewat JavaScript.

### A-07 — Fokus menu mobile tidak terkurung

**Severity:** P1
**Requirement:** FR-G05, NFR-02
**Bukti:**

- `js/main.js:29–36` — hanya `main` dan footer yang diberi `inert`.
- Header, brand, dan tombol menu tetap bisa difokuskan di belakang panel.
- Mega menu tidak punya `role="dialog"`, `aria-modal`, atau focus trap.

**Dampak:** Pengguna keyboard bisa keluar dari panel tanpa sadar. Pengguna pembaca layar
tidak mendapat konteks bahwa panel adalah menu modal.

**Tindakan:** Tambahkan `role="dialog"`, `aria-modal="true"`, label dialog, dan focus trap.
Saat ditutup, kembalikan fokus ke tombol menu. Alternatif lain: jadikan panel bukan modal
dan jangan gunakan `inert`.

### A-08 — Heading kategori melompat dari h1 ke h3

**Severity:** P1
**Requirement:** NFR-02, NFR-04
**Bukti:** `menu/makanan/index.html:106` — `h1`; kartu memakai `h3` di baris 124, 135, dst.
Tidak ada `h2` di antara keduanya. Sama di `menu/minuman/index.html`.

**Dampak:** Struktur dokumen membingungkan pembaca layar dan mesin pencari.

**Tindakan:** Tambahkan `h2` (bisa visually hidden) “Daftar menu Makanan” sebelum grid,
atau ubah judul kartu menjadi `h2`.

### A-09 — Format harga belum diterapkan

**Severity:** P0 (konten)
**Requirement:** FR-C04
**Bukti:** Halaman kategori belum menampilkan harga karena data resmi belum ada.
**Status:** Sebagian — script sudah memformat harga sebagai `Rp15.000`; data harga
resmi masih menunggu pemilik.

**Dampak:** Tidak ada harga yang bisa dibaca pengunjung.

**Tindakan:** Setelah harga resmi tersedia, isi kolom `harga` di `content/menu.csv`
dengan angka (misalnya `15000`) lalu jalankan build. Jangan menulis harga manual di HTML.

### A-10 — `aria-current` belum ada di tombol Menu

**Severity:** P2
**Requirement:** FR-G06
**Bukti:** `menu/index.html:25`, `menu/makanan/index.html:25`,
`menu/minuman/index.html:25` — tombol Menu memakai class `is-active`, tetapi tidak
memakai `aria-current`.

**Dampak:** Pengguna pembaca layar tidak mendapat penanda halaman aktif di navigasi
utama. Halaman Beranda, Tentang, dan Lokasi sudah benar.

**Tindakan:** Tambahkan `aria-current="page"` pada tombol Menu di halaman Menu dan
halaman kategori, atau ubah penanda aktif menjadi tautan yang sesuai.

### A-11 — Footer belum memuat informasi kedai

**Severity:** P1 (konten)
**Requirement:** FR-G07, FR-L01–L04
**Bukti:** Footer di semua halaman hanya berisi brand, copyright, dan tiga tautan.
`docs/04-sitemap.md` merencanakan alamat singkat, jam buka, WhatsApp, Instagram, dan Maps.

**Dampak:** Informasi penting tidak bisa diakses dari halaman mana pun.

**Tindakan:** Setelah data pemilik tersedia, tambahkan alamat singkat, jam buka, WhatsApp,
Instagram, dan tautan Maps. Jangan mengarang tautan.

### A-12 — Copy internal dan placeholder masih terlihat

**Severity:** P1 (konten)
**Requirement:** Prinsip konten PRD, FR-H09
**Bukti saat audit:**

- `index.html:127` — “Tidak ada pemesanan online di versi ini.”
- `menu/index.html:134–137` — “Catatan wireframe…”
- `tentang/index.html:130–132, 156–159` — “Contoh struktur”, “Catatan wireframe…”
- `lokasi/index.html:127–130, 140–143` — catatan wireframe.

**Dampak:** Bahasa internal proyek terlihat oleh pengunjung. Ini mengurangi kesan
profesional dan tidak boleh ikut terbit.

**Status:** Sebagian — copy internal sudah dibersihkan: “Tidak ada pemesanan online di
versi ini.”, catatan wireframe, label “Wireframe”, dan “Contoh struktur” sudah dihapus.
Placeholder data seperti alamat, jam buka, kontak, dan cerita tetap ada sampai pemilik
mengirim data resmi.

**Tindakan:** Ganti empty state dan placeholder data dengan copy final dari pemilik.
Jangan mengarang isi. Panduan pengumpulan ada di `docs/07-owner-content-request.md`.

### A-13 — Ikon play pada slide video menyesatkan

**Severity:** P2
**Requirement:** FR-H02, FR-H04
**Bukti:** `index.html:110` — `.hero-slide__play`; `css/style.css:562–588` — ikon play
dekoratif, tidak bisa diklik.

**Dampak:** Pengunjung mengira video bisa diputar dengan mengklik ikon, padahal slide
hanya background. Ini false affordance.

**Tindakan:** Hapus ikon play untuk video background, atau jadikan video benar-benar
bisa diklik untuk play/pause dengan kontrol yang jelas.

### A-14 — Belum ada empty state kategori

**Severity:** P2
**Requirement:** FR-C07
**Status:** Selesai — empty state dihasilkan oleh build script saat kategori kosong.

**Bukti saat audit:** `menu/makanan/index.html:118–184` dan
`menu/minuman/index.html:118–184` selalu menampilkan kartu. Tidak ada elemen pesan kosong.

**Dampak:** Jika nanti data kategori kosong, grid akan tampak rusak atau tidak jelas.

**Tindakan:** Tambahkan pesan “Menu kategori ini sedang diperbarui” yang hanya tampil
saat daftar kosong.

### A-15 — Bukti QA browser dan perangkat belum ada

**Severity:** P1
**Requirement:** Acceptance criteria, NFR-01
**Bukti:** Tidak ada catatan uji browser/perangkat. Chrome headless di mesin ini gagal
dengan exit code 134, sehingga screenshot belum tersedia.

**Dampak:** Layout, overflow, dan perilaku slider di HP belum terbukti. Acceptance
criteria “uji Safari/Chrome mobile dan desktop dicatat” belum terpenuhi.

**Tindakan:** Uji manual di Chrome dan Safari desktop, lalu di satu iPhone dan satu
Android. Catat hasil, screenshot, dan masalah. Minimal uji lebar 360 px, 390 px,
768 px, dan 1440 px.

### A-16 — SEO sosial dan identitas situs belum lengkap

**Severity:** P2
**Requirement:** NFR-04
**Bukti:** Semua `<head>` hanya berisi title, description, viewport, dan stylesheet.
Belum ada favicon, canonical, Open Graph/Twitter card, `sitemap.xml`, atau `robots.txt`.

**Dampak:** Tautan yang dibagikan ke WhatsApp/Instagram tidak punya preview yang rapi.
Favicon belum ada.

**Tindakan:** Setelah domain dan logo tersedia, tambahkan favicon, OG image, canonical,
sitemap, dan robots.txt. Jangan menambahkan URL domain sebelum domain ditentukan.

### A-17 — Target skip link belum fokusabel

**Severity:** P2
**Requirement:** NFR-02
**Bukti:** Semua halaman memakai `<main id="main">` tanpa `tabindex="-1"`.

**Dampak:** Pengguna keyboard yang memakai “Lewati ke konten” tidak selalu berpindah
fokus ke konten utama; browser hanya menggulir.

**Tindakan:** Tambahkan `tabindex="-1"` pada `<main>` dan pastikan fokus terlihat
atau tidak mengganggu.

### A-18 — `100svh` belum punya fallback

**Severity:** P2
**Requirement:** NFR-01
**Bukti:** `css/style.css:486` — `height: 100svh;` tanpa `height: 100vh` sebelumnya.

**Dampak:** Browser lama yang tidak mendukung `svh` tidak mendapat hero setinggi layar.

**Tindakan:** Tambahkan `height: 100vh;` sebelum `height: 100svh;`.

### A-19 — Inline style tersebar di tiga halaman

**Severity:** P2
**Requirement:** NFR-07 (kerapian)
**Bukti:** `menu/makanan/index.html:186`, `menu/minuman/index.html:186`,
`lokasi/index.html:127` memakai `style="margin-top: ..."`.

**Dampak:** Gaya tidak terpusat dan lebih sulit dirawat.

**Tindakan:** Pindahkan ke class CSS, misalnya `.section-note--spaced`.

### A-20 — Label ARIA pada elemen tanpa role

**Severity:** P2
**Requirement:** NFR-02
**Bukti:** `index.html:69` (dan halaman lain) — `<div class="mega-menu__media" aria-label="...">`
tanpa `role`. `aria-label` pada elemen generik tidak selalu diumumkan.

**Dampak:** Label grup media mungkin tidak dibacakan.

**Tindakan:** Tambahkan `role="group"` atau gunakan `aria-labelledby` ke teks yang terlihat.

## 5. Matriks requirement

Keterangan: **P** pass, **S** partial, **F** fail, **G** gap, **O** opsional.

### Global

| ID | Status | Catatan |
|---|---|---|
| FR-G01 | P | Wordmark membuka `/` |
| FR-G02 | P | Navigasi desktop lengkap |
| FR-G03 | P | Mega menu + 3 kartu media |
| FR-G04 | P | Escape, klik luar, tombol tutup mobile |
| FR-G05 | P | Menu mobile layar penuh dengan dialog, focus trap, dan `inert` |
| FR-G06 | P | `aria-current="page"` sudah ada di tombol Menu halaman Menu dan kategori |
| FR-G07 | S | Footer belum memuat alamat/jam/kontak |
| FR-G08 | P | Announcement bar di semua halaman kecuali Beranda |
| FR-G09 | P | `lang`, title, description unik |

### Beranda

| ID | Status | Catatan |
|---|---|---|
| FR-H01 | P | Full-bleed 100svh |
| FR-H02 | S | Slot video ada; file video belum ada |
| FR-H03 | P | Interval 6 detik |
| FR-H04 | P | Panah, titik dengan target 44 px, jeda |
| FR-H05 | P | Fokus dan tab tersembunyi menghentikan autoplay |
| FR-H06 | P | Reduced motion |
| FR-H07 | P | Swipe pointer |
| FR-H08 | P | Header transparan lalu solid |
| FR-H09 | P | Judul, lead, CTA |
| FR-H10 | P | Dua kartu kategori |
| FR-H11 | P | Section menu contoh sudah dihapus; menunggu menu unggulan asli |
| FR-H12 | P | Ringkasan Tentang dan Lokasi |

### Menu

| ID | Status | Catatan |
|---|---|---|
| FR-M01 | P | Dua panel kategori |
| FR-M02 | P | Foto, judul, kalimat, tautan |
| FR-M03 | P | Split-screen, bertumpuk di HP |

### Makanan / Minuman

| ID | Status | Catatan |
|---|---|---|
| FR-C01 | P | Hero, judul, deskripsi ada |
| FR-C02 | P | Switcher dengan `aria-current` |
| FR-C03 | S | Struktur kartu siap; isi menunggu `content/menu.csv` |
| FR-C04 | F | Script memformat `Rp15.000`; harga resmi belum ada |
| FR-C05 | P | Semua item CSV tampil, tanpa Load More |
| FR-C06 | P | Tidak ada CTA pembelian |
| FR-C07 | P | Empty state muncul saat kategori kosong |
| FR-C08 | P | Tautan ke kategori lain |

### Tentang

| ID | Status | Catatan |
|---|---|---|
| FR-T01 | F | Cerita masih placeholder |
| FR-T02 | S | Foto masih placeholder |
| FR-T03 | O | Visi/misi menunggu data |
| FR-T04 | P | Tidak ada klaim yang dipalsukan |

### Lokasi

| ID | Status | Catatan |
|---|---|---|
| FR-L01 | F | Alamat “Belum tersedia” |
| FR-L02 | F | Jam buka “Belum tersedia” |
| FR-L03 | F | Belum ada tautan Maps |
| FR-L04 | F | Belum ada WhatsApp |
| FR-L05 | O | Fasilitas menunggu konfirmasi |
| FR-L06 | O | Pembayaran menunggu konfirmasi |

### Non-functional

| ID | Status | Catatan |
|---|---|---|
| NFR-01 | S | Breakpoint ada; belum diuji di perangkat |
| NFR-02 | S | Fokus, heading, dan target sentuh sudah diperbaiki; belum diuji di perangkat |
| NFR-03 | S | Ringan, tetapi belum diukur Lighthouse |
| NFR-04 | S | Title/meta ada; heading sudah rapi, SEO sosial belum |
| NFR-05 | P | HTML + CSS + JS tanpa library berat |
| NFR-06 | F | Belum deploy |
| NFR-07 | P | Menu dibangun dari `content/menu.csv` menjadi HTML statis |
| NFR-08 | P | Tidak ada form/pelacakan |

## 6. Acceptance criteria

| Kriteria | Status |
|---|---|
| Enam halaman HTTP 200 tanpa 404 | Lulus |
| Halaman menu sinkron dengan `content/menu.csv` | Lulus (`--check`) |
| Tidak ada teks placeholder | Belum; data kedai masih empty state, copy internal sudah bersih |
| Semua item punya nama, harga, foto resmi | Belum |
| Harga format konsisten | Belum; script siap, data harga belum ada |
| Navigasi keyboard desktop/mobile | Sebagian; focus trap sudah ada, belum diuji browser |
| Mega menu bisa ditutup Escape dan klik luar | Lulus |
| Hero autoplay, jeda, reduced motion | Lulus; video masih poster |
| Tidak ada overflow di 360 px | Belum diuji |
| Semua gambar punya alt | Lulus, tetapi alt masih “Contoh…” |
| Alamat, jam, WhatsApp, Maps terverifikasi | Belum |
| Izin foto dan publikasi | Belum |
| Uji Safari/Chrome mobile dan desktop | Belum |
| Website online | Belum |

## 7. Blocker konten dari pemilik

| Kebutuhan | Dampak | Status |
|---|---|---|
| Logo dan favicon | Identitas belum final | Belum |
| Daftar menu final | Kartu menu tidak bisa diisi | Belum |
| Harga resmi | FR-C04 tidak bisa lulus | Belum |
| Foto menu/hero/interior | Semua foto masih placeholder | Belum |
| Video suasana kedai | Slide video hanya poster | Belum |
| Alamat dan patokan | Halaman Lokasi kosong | Belum |
| Jam buka | Halaman Lokasi kosong | Belum |
| WhatsApp dan Instagram | Footer dan CTA kontak kosong | Belum |
| Titik Google Maps | Tautan Maps belum ada | Belum |
| Izin publikasi | Website tidak boleh terbit | Belum |
| Cerita dan nilai kedai | Halaman Tentang kosong | Belum |
| Menu unggulan | Section Beranda belum bisa diisi | Belum |
| Domain dan hosting | Deploy belum bisa | Belum |

## 8. Prioritas perbaikan

### Tahap A — bisa dikerjakan sekarang, tanpa menunggu pemilik

| # | Tindakan | Status |
|---|---|---|
| 1 | Sembunyikan section menu contoh di Beranda (A-04) | Selesai |
| 2 | Perbesar target klik titik slide (A-05) | Selesai |
| 3 | Izinkan pinch zoom di hero (A-06) | Selesai |
| 4 | Perbaiki dialog dan focus trap menu mobile (A-07) | Selesai |
| 5 | Perbaiki hierarki heading kategori (A-08) | Selesai |
| 6 | Tambahkan `aria-current` pada tombol Menu (A-10) | Selesai |
| 7 | Hapus ikon play video yang menyesatkan (A-13) | Selesai |
| 8 | Tambahkan `tabindex="-1"` pada `main` (A-17) | Selesai |
| 9 | Tambahkan fallback `100vh` (A-18) | Selesai |
| 10 | Pindahkan inline style ke CSS (A-19) | Selesai |
| 11 | Tambahkan `role="group"` pada media mega menu (A-20) | Selesai |
| 12 | Putuskan dan kerjakan sumber data menu (A-03) | Selesai — `scripts/build-menu.mjs` |
| 13 | Bersihkan copy internal dan label “Wireframe” (A-12) | Selesai untuk copy internal; data kedai menunggu pemilik |

Validasi Tahap A: `node --check js/main.js` dan `node --check scripts/build-menu.mjs`
lulus, `node scripts/build-menu.mjs --check` melaporkan halaman sinkron, kurung CSS
seimbang (235/235), tidak ada `style=` atau ikon play tersisa, semua rute dan aset utama
HTTP 200, tidak ada tautan internal rusak, tidak ada ID duplikat, tidak ada lompatan
heading, dan tidak ada catatan wireframe atau label “Wireframe” di halaman publik.
Empty state kategori juga sudah aktif (A-14). Paket permintaan konten ada di
`docs/07-owner-content-request.md`.

### Tahap B — setelah konten dari pemilik masuk

1. Kirim paket permintaan konten (`docs/07-owner-content-request.md`) ke pemilik.
2. Ganti seluruh menu, harga, foto, dan video.
3. Isi cerita Tentang dan seluruh info Lokasi.
4. Lengkapi footer dan tautan kontak.
5. Ganti sisa empty state dan label “Contoh” setelah aset asli masuk.
6. Tambahkan favicon, OG image, canonical, dan sitemap.
7. Verifikasi kontras teks di atas foto asli.

### Tahap C — QA dan rilis

1. Uji 360 px, 390 px, 768 px, dan 1440 px.
2. Uji Chrome dan Safari desktop serta iPhone/Android.
3. Uji keyboard dan pembaca layar.
4. Jalankan Lighthouse.
5. Deploy dan uji ulang URL produksi.

## 9. Keputusan yang dibutuhkan

1. **Video:** tetap tampil sebagai poster sampai video ada, atau hapus slide video dulu?
2. ~~**Menu unggulan:** sembunyikan section Beranda sekarang, atau tunggu pemilik?~~
   Sudah diputuskan: section dihapus sampai ada menu unggulan asli.
3. ~~**Sumber data menu:** build script dari CSV, JSON + JS, atau tetap HTML manual?~~
   Sudah diputuskan: build script CSV → HTML statis (`scripts/build-menu.mjs`).
4. **Tentang dan Lokasi:** tetap dua halaman atau digabung?
5. **Footer:** informasi apa yang wajib tampil di semua halaman?

## 10. Kesimpulan

prototipe layak dilanjutkan, tetapi belum layak disebut final. Struktur dan interaksi
utama sudah benar; yang perlu dibereskan adalah konten asli, detail aksesibilitas yang
belum diuji di perangkat, dan bukti pengujian.

Rekomendasi: Tahap A sudah selesai. Berikutnya Tahap B: kirim paket permintaan konten
ke pemilik, isi `content/menu.csv`, lalu ganti placeholder. Jangan menambah fitur baru
sebelum temuan P0 dan P1 selesai.

# Audit menyeluruh NAWASENA

Tanggal pemeriksaan: 11 November 2026.

## Kesimpulan

**Belum layak diberi status lolos audit antislop atau responsif penuh.** Ada bug aset, interaksi menu, dan aksesibilitas yang terbukti melalui HTTP, pemeriksaan sumber, serta eksekusi JavaScript dengan DOM tiruan. Uji render browser terhambat: Chrome lokal yang diluncurkan Playwright berhenti saat startup dengan SIGABRT. Tidak ada bukti screenshot, hasil klik browser, atau pengukuran overflow nyata.

Audit ini tidak mengubah HTML, CSS, JavaScript aplikasi, CSV, atau aset. File baru hanya laporan dan skrip pemeriksaan di folder ini. Tidak mengirim pesan WhatsApp, mengubah harga, menginstal dependency, atau mengubah pengaturan sistem.

## Cakupan dan metode

- Enam halaman: Beranda, Menu, Makanan, Minuman, Tentang, Lokasi.
- Seluruh `css/style.css`, `js/main.js`, `content/menu.csv`, dan pembaca/pembuat menu.
- Aset yang direferensikan HTML, tautan internal beserta anchor, struktur heading/landmark, label formulir, ID, dan alt.
- Antislop core/UI/human/mobile, prinsip UX, serta motion: tujuan, kurva/durasi, interruptibility, performa, aksesibilitas, dan konsistensi.
- Stack: HTML statis, satu CSS, satu JavaScript vanilla; tidak memakai framework atau library motion. Tidak ada build frontend. `build-menu.mjs` hanya generator konten katalog.
- Arah yang dipertahankan: editorial hangat, krem/hijau tua, serif untuk judul, foto asli. ENERGY 2 / RHYTHM 2 untuk halaman cerita; MOTION 1 untuk konten/formulir. Carousel dan tiga video adalah pilihan yang diminta pengguna, bukan otomatis dianggap dekorasi salah.

### Arti bukti

- **HTTP:** benar-benar diminta melalui server lokal.
- **Logika:** kode aplikasi dieksekusi pada Node VM dengan DOM tiruan; bukan browser dan tidak mengukur layout, focus native, decoding, atau performa.
- **Sumber:** terbaca langsung dan dapat dijelaskan melalui semantik HTML/CSS; belum divalidasi dengan render.
- **Risiko/belum terverifikasi:** butuh browser/perangkat atau konfirmasi pemilik. Tidak dihitung sebagai kerusakan visual yang sudah terlihat.

## Temuan prioritas

Nomor stabil untuk memilih perbaikan. Severity menunjukkan dampak praktis; pelanggaran Hard Gate antislop tetap memblokir kelulusan walaupun dampak kosmetiknya rendah.

| # | Severity | Area | Lokasi | Bukti dan dampak | Ringkasan perbaikan |
|---|---|---|---|---|---|
| 1 | HIGH | Aset/tampilan | `menu/index.html:111,121`; `menu/makanan/index.html:101`; `menu/minuman/index.html:101` | **HTTP:** dua file background menghasilkan empat respons 404. Panel kategori dan hero tidak mendapat foto yang diminta. R-38/R-40. | Hubungkan ke foto yang benar dari aset pengguna; jangan menebak nama file baru. |
| 2 | HIGH | Menu laptop | `js/main.js:148-151,215-219` | **Logika:** `pointerenter` membuka menu, lalu `click` pada tombol yang sama membaliknya menjadi tertutup. Klik pertama dengan mouse bisa menutup alih-alih membuka. R-26. | Satukan state hover/click agar klik sesudah hover tidak menutup secara tidak sengaja. |
| 3 | HIGH | Keyboard/video HP | `js/main.js:104-109,168-184` | **Logika + sumber:** daftar focusable tidak mencakup `video[controls]`; focus trap membungkus Tab dari tautan terakhir kembali ke awal. Video berada setelah tautan, sehingga Tab normal tidak mencapai kontrol video. R-32/R-39. | Sertakan media yang dapat difokuskan dan uji kontrol native serta Shift+Tab di browser. |
| 4 | HIGH | Fokus menu laptop | `js/main.js:226-229` | **Logika:** timer pointerleave menutup menu tanpa memeriksa fokus keyboard. Fokus dapat tertinggal di dalam panel yang disembunyikan ketika mouse keluar. R-32. | Jangan menutup lewat hover ketika fokus masih di dalam; tangani focusout dan timer secara konsisten. |
| 5 | HIGH | State reservasi | `index.html:221`; `css/style.css:675-684`; `js/main.js:25-28` | **Sumber/cascade:** anchor fallback memakai `hidden` tetapi class `.text-link` memberi `display:inline-flex`. Author CSS dapat mengalahkan default user-agent `[hidden]`; aturan khusus hidden hanya ada untuk komponen lain. Teks fallback dapat tampil sebelum punya href atau setelah disembunyikan ulang. R-26/R-27/R-39. | Pastikan hidden benar-benar menyembunyikan elemen; uji sebelum submit, sesudah submit, dan sesudah edit. |
| 6 | HIGH | Fokus di area gelap | `css/style.css:181-184,1047-1050`; `index.html:227-254` | **Perhitungan warna:** focus ring hijau `#2f4a3a` di atas area gelap `#1f1c19` hanya **1,75:1**, di bawah kebutuhan 3:1 untuk indikator. Hero sudah punya override, bagian Lokasi gelap belum. R-32. | Pakai ring terang yang sesuai pada permukaan gelap tanpa menghapus outline. |
| 7 | HIGH | Kejujuran harga | `content/menu.csv:2-8`; `scripts/build-menu.mjs:305-306` | **Sumber:** seluruh harga Rp17.000 berstatus draf dan perlu konfirmasi di catatan CSV, tetapi tampil sebagai harga final tanpa penanda di halaman. Bukan bukti harganya salah, melainkan belum layak dianggap terverifikasi. R-17/R-38. | Minta konfirmasi harga; bila belum ada, beri penanda draf yang terlihat atau jangan tampilkan harga final. |
| 8 | HIGH, konflik keputusan | Carousel otomatis | `index.html:131-139`; `js/main.js:250-252,287-291` | **Sumber:** slideshow berulang otomatis tanpa kontrol jeda yang terlihat. Tombol jeda sebelumnya memang diminta dihapus pengguna; itu keputusan sadar, tetapi bertentangan dengan R-39/WCAG 2.2.2. Fokus dan reduced motion menghentikan rotasi, bukan pengganti kontrol umum. | Jangan mengembalikan tombol diam-diam. Pilih bersama pengguna: kontrol jeda alternatif yang sesuai desain, atau nonaktifkan autoplay. |
| 9 | MEDIUM | Beban foto di HP | `index.html:103,107,111`; `tentang/index.html:109,120,127` | **Ukuran file:** tiga background berjumlah **10,26 MiB**; tiga foto Tentang **5,78 MiB**. PNG besar dan tidak ada `srcset/sizes`. Ini beban data nyata, bukan klaim LCP buruk yang sudah terukur. | Turunan WebP/AVIF dan ukuran responsif, simpan file asli; ukur ulang setelahnya. |
| 10 | MEDIUM | Tampilan masih draf | `index.html:154-166` | **Sumber:** kategori beranda masih placeholder bergradien/garis berlabel Foto makanan/minuman, padahal aset produk sudah ada. Placeholder jujur, bukan konten palsu, tetapi belum memenuhi liveliness/finishing C-3/C-5/R-20. | Pakai foto produk yang disetujui dan cocok untuk dua kategori, tanpa menambah dekorasi. |
| 11 | MEDIUM, kondisi no-JS | Reservasi | `index.html:197-222` | **Sumber/HTML:** form tidak punya method/action dan tombol tetap aktif saat JS mati. Submit native default adalah GET ke halaman sekarang, sehingga isian dapat masuk ke query URL tanpa membuka WhatsApp. Pesan noscript sudah ada, tetapi tidak menonaktifkan jalur submit tersebut. C-4/R-26. | Tampilkan CTA WhatsApp sebagai fallback no-JS dan jangan biarkan data formulir diserialisasi ke URL halaman. |
| 12 | MEDIUM | Target sentuh/feedback | `css/style.css:293-309,675-684,1287-1291,1644-1647` | **Sumber:** beberapa tautan berdiri sendiri tidak diberi area sentuh minimum 44px. Perkiraan line box default: nav HP sekitar 27px, footer sekitar 22px. Bukan pengukuran bounding box browser. State active khusus praktis hanya tombol reservasi. R-03/R-39. | Besarkan hit area tautan navigasi/CTA, bukan semua link inline; tambahkan feedback tekan yang tidak menggeser layout. |
| 13 | MEDIUM | Hover di touchscreen | `css/style.css:1089-1092,1342-1344` | **Sumber, perlu perangkat:** transform pada `:hover` tidak dibatasi capability query. Berisiko hover tertinggal setelah tap pada browser sentuh; belum direproduksi di HP asli. | Batasi efek hover bergerak pada `(hover:hover) and (pointer:fine)` dan sediakan active feedback. |
| 14 | MEDIUM | Jam reservasi | `js/main.js:13-20,39-48`; `index.html:207-208` | **Sumber:** pembanding tanggal/jam memakai zona waktu perangkat, pesan dan label jam tidak menyebut WIB. Pengunjung di luar WIB dapat mengajukan jam yang ditafsirkan berbeda oleh kedai. Tidak ada sistem slot dan hal ini sudah dijelaskan dengan benar. | Nyatakan WIB di label/pesan dan gunakan zona kedai untuk validasi waktu lampau; jangan mengarang slot/kapasitas. |
| 15 | LOW dampak visual, Hard Gate | Copy antislop | Keenam `<title>`; `menu/index.html:113,123` | **Sumber:** U+2014 masih ada pada title dan label kategori. R-02 melarang karakter ini pada copy agent; bukan berarti identitas serif/krem salah. | Ganti separator yang melanggar dengan titik dua atau tanda lain; tidak perlu mendesain ulang. |
| 16 | LOW | Copy berorientasi struktur | `index.html:146-148`; `menu/index.html:103-105`; `tentang/index.html:117,132` | **Sumber/penilaian editorial:** beberapa teks menjelaskan jumlah halaman atau foto, bukan membantu memilih produk/mengenal kedai. Terasa seperti penjelasan wireframe. Tidak perlu mengganti dengan sejarah fiktif. C-3/R-16. | Ringkas ke kebutuhan pengunjung dengan informasi nyata; sejarah brand hanya jika pemilik memberi datanya. |

## Status perbaikan #1–#6 (11 November 2026)

Enam temuan prioritas sudah diperbaiki dan diverifikasi ulang. Belum ada klaim render browser.

| # | Perubahan | Verifikasi |
|---|---|---|
| 1 | `backgroud_makanan.png` → `/assets/images/tentang/09-burger-takeaway.png` (1241×1268); `backgroud_minuman.png` → `/assets/images/menu/minuman/02-tiga-minuman.png` (1114×1412). Atribut `width/height` HTML sudah cocok persis dengan kedua file, jadi hanya `src` yang diubah. Foto milik pengguna, `alt=""` tetap karena dekoratif di balik overlay. | **HTTP:** `MISSING MEDIA []` — 404 hilang. |
| 2 | `js/main.js`: state `megaOpenedByPointer` di-set saat `pointerenter` (mouse + canHover), di-reset di `setMegaOpen(false)`. Klik pada toggle saat menu terbuka lewat hover tidak lagi menutup; klik kedua menutup; klik saat tertutup tetap membuka. | **Logika:** tiga skenario klik/hover lolos. Feel hover belum diuji di browser. |
| 3 | `getFocusable()` kini menyertakan `video[controls]` sehingga Tab pada menu HP dapat mencapai kontrol video. | **Logika:** selector mengandung `video[controls]`. Kontrol native video belum diuji di browser/perangkat. |
| 4 | Timer `pointerleave` tidak menutup menu bila `document.activeElement` masih di dalam panel; tambahan `focusout` menutup menu hover-opened saat fokus pindah keluar (menu yang dibuka lewat klik tidak terganggu). | **Logika:** pointerleave dengan fokus di dalam tetap terbuka, tanpa fokus tertutup; focusout konsisten. |
| 5 | `css/style.css`: aturan global `[hidden] { display: none !important; }` setelah reset, sehingga fallback reservasi (`.text-link` dengan `display: inline-flex`) benar-benar tersembunyi. Aturan `[hidden]` komponen lain setuju arah. | **Sumber:** cascade kini eksplisit; perilaku hidden fallback sudah diuji pada logika #5 sebelumnya. |
| 6 | Override ring fokus untuk permukaan gelap: `.section--dark :focus-visible { outline-color: var(--paper); }`, mengikuti pola `.hero-slider`. | **Perhitungan:** paper di atas ink `#1f1c19` = **15,21:1** (sebelumnya 1,75:1). |

Verifikasi ulang setelah perbaikan: `node --check js/main.js` lolos; `node scripts/build-menu.mjs --check --strict` sinkron (4 Makanan, 3 Minuman); `git diff --check` bersih; keenam halaman dimuat; tidak ada media hilang atau tautan internal rusak.

**Catatan:** foto `02-tiga-minuman.png` kini dipakai di halaman Tentang dan Minuman — pemakaian ulang file yang sama, bukan duplikasi aset. Render visual (posisi foto di hero, ring di layar, interaksi hover nyata) tetap butuh browser; matriks responsif pada bagian berikutnya masih BELUM TERUJI.

## Status perbaikan #7 (11 November 2026)

Pemilik mengonfirmasi harga: **Makanan Rp15.000, Minuman Rp18.000** (berbeda dari draf Rp17.000). `content/menu.csv` diperbarui (kolom `harga` dan `catatan` kini "Harga dikonfirmasi pemilik 11 November 2026"), lalu `node scripts/build-menu.mjs` meregenerasi halaman Makanan dan Minuman.

Verifikasi: `build-menu.mjs --check --strict` sinkron (4 Makanan @ Rp15.000, 3 Minuman @ Rp18.000); grep seluruh HTML/MDJS di luar folder audit tidak menemukan sisa `17.000`. Harga final kini boleh ditampilkan tanpa penanda draf.

## Keputusan pemilik: video mega menu polos (11 November 2026)

Pemilik melaporkan tombol kontrol (pause, waktu, bisu, layar penuh) muncul di video menu saat dibuka dari HP, dan meminta video tampil polos. Tindakan: atribut `controls` dihapus dari seluruh video mega menu di keenam halaman (awalnya hanya `index.html`, dilengkapi setelah ditemukan di halaman lain); fallback `video.controls = true` pada `js/main.js` dihapus (autoplay yang gagal kini membiarkan frame pertama tampil, bukan menampilkan kontrol); `video[controls]` dikeluarkan dari selector `getFocusable()` karena tidak ada lagi media berkontrol.

Konsekuensi yang disadari: temuan #3 lama (Tab tidak mencapai kontrol video) menjadi tidak berlaku karena video tidak lagi punya kontrol dan tidak fokusable; video tidak bisa dijeda manual oleh pengunjung — sesuai keputusan pemilik untuk video suasana senyap (muted). Verifikasi: `node --check` dan seluruh logic-checks lolos, termasuk asersi baru bahwa tidak ada `controls` pada video mega menu.

## Keputusan pemilik: carousel beranda tetap autoplay (11 November 2026)

Temuan #8 ditutup sebagai keputusan pemilik: slideshow hero tetap berputar otomatis tanpa tombol jeda. Tidak ada perubahan kode. Pengaman yang sudah ada dipertahankan: rotasi berhenti saat slider menerima fokus keyboard dan menghormati `prefers-reduced-motion`. Sisa selisih dengan WCAG 2.2.2 (tidak ada kontrol jeda umum) tercatat sebagai pilihan sadar pemilik, bukan kelalaian.

## Perbaikan #9–#16 (11 November 2026)

| # | Perubahan | Verifikasi |
|---|---|---|
| 9 | Turunan WebP dibuat dan dipasang (srcset/sizes, CSV menu regenerasi). Setelah dua kali umpan balik pemilik — resolusi turun di layar besar, lalu tampilan burem di HP — **diputuskan untuk kembali penuh ke PNG**: semua referensi mengarah ke PNG asli (yang tidak pernah diubah), srcset/sizes dilepas, file WebP hasil turunan dihapus. Foto tetap punya `width/height` + aspect-ratio CSS dan lazy loading. | **Ukuran:** referensi media unik kembali **34,68 MiB** (PNG). **HTTP:** tidak ada media hilang; grep nol sisa `webp`. Keputusan pemilik: kualitas visual diprioritaskan di atas penghematan data. |
| 10 | Kartu kategori beranda memakai foto produk asli (burger, matcha) menggantikan placeholder gradien; CSS `.ph` mati dihapus (tidak dipakai halaman mana pun). | **HTTP/struktur:** semua img punya alt; halaman dimuat. Render visual belum dinilai. |
| 11 | Tanpa JS: `html.no-js` (dibuang oleh skrip inline di head) menyembunyikan formulir dan menampilkan CTA WhatsApp dalam `<noscript>`; isian tidak lagi bisa terserialisasi ke URL. | **Sumber:** satu-satunya jalur submit non-JS kini CTA noscript. Perilaku browser no-JS nyata belum diuji. |
| 12 | Target sentuh: tautan footer + padding (≈44px), tautan mobile mega menu + padding, `.text-link` diperluas lewat `::after` inset (tampilan tetap); feedback tekan `:active` (opacity) tanpa pergeseran layout. `nav-toggle`, `mega-close`, `hero-dot`, `category-switch`, input sudah ≥44px dari sebelumnya. | **Sumber:** perhitungan line-box + padding ≥44px. Bounding box nyata belum diukur di browser. |
| 13 | `:hover` bergerak (category-card translateY, category-panel scale) dibungkus `@media (hover: hover) and (pointer: fine)`; sentuh dapat `:active`. | **Sumber:** cascade eksplisit. Perangkat sentuh nyata belum diuji. |
| 14 | Reservasi memakai waktu kedai (Asia/Jakarta, UTC+7) untuk `min`, tanggal lampau, dan jam lewat; label "Jam kunjungan (WIB)" dan pesan WhatsApp `Jam: HH:MM WIB`. | **Logika:** seluruh uji validasi lolos ulang. Konfirmasi lintas zona perangkat perli uji browser. |
| 15 | Seluruh U+2014 di copy (6 `<title>`, 2 label kategori) diganti `·`. | **Grep:** nol sisa `—` di HTML di luar folder audit. |
| 16 | Copy struktural diperbaiki: section-note beranda, lead halaman Menu, dan dua paragraf Tentang kini menjelaskan menu/proses, bukan struktur situs atau komentar tentang foto. | **Sumber:** editorial, tanpa fakta fiktif. |

Verifikasi ulang: `node --check js/main.js`, logic-checks (semua PASS), `build-menu.mjs --check --strict` sinkron, `git diff --check` bersih, keenam halaman dimuat, `MISSING MEDIA []`, `BROKEN INTERNAL LINKS []`.

**Batasan:** belum ada bukti render — matriks responsif (320–1440px), feel hover/sentuh, dan no-JS nyata tetap butuh browser atau perangkat.

## Keputusan pemilik: background hero beranda baru (11 November 2026)

Pemilik mengganti tiga background hero beranda dengan gambar HD hasilnya sendiri (1672×941, PNG): meja makan bersama (`hero-meja-makan.png`, 2,98 MiB), tiga minuman NAWASENA (`hero-tiga-minuman.png`, 2,25 MiB), dan booth NAWASENA malam hari (`hero-booth-malam.png`, 2,28 MiB). Total 7,51 MiB — lebih ringan dari tiga background sebelumnya (±10,4 MiB). Slide 1 dimuat prioritas tinggi; slide 2–3 lazy. Label slide dan `width/height` disesuaikan; background lama tetap tersimpan di `assets/images/background*.png` dan tidak lagi direferensikan. Verifikasi: nol media hilang, nol tautan rusak.

## Halaman Tentang diperluas (11 November 2026)

Atas permintaan pemilik (mengacu struktur editorial situs TUKU, inspirasi struktur saja tanpa aset), halaman Tentang dibangun ulang memakai enam foto seri baru `tentang/tentang1.png`–`tentang6.png` (1672×941, milik pemilik): mampir sore (`tentang3`), penyiapan arang dan roti (`tentang2`), penataan dari atas (`tentang4`), pembagian burger malam hari (`tentang1`), dan galeri dua foto meja makan (`tentang5`, `tentang6`). Struktur: intro (foto 02-tiga-minuman dipertahankan), dua scene lebar penuh, dua baris cerita selang-seling (kelas `.about-story--reverse`), galeri `.about-gallery`, dan penutup `.about-outro` dengan CTA. Foto lama 07/08 tidak lagi direferensikan halaman Tentang (masih dipakai beranda). Copy naratif tanpa fakta fiktif: tidak ada tanggal, angka, atau sejarah yang dikarang. Referensi media unik kini 46,78 MiB (halaman Tentang memuat 7 PNG penuh sesuai keputusan pemilik mempertahankan PNG). Verifikasi: struktur/alt/label/ID lolos, nol media hilang, nol tautan rusak. Render visual belum dinilai.

## Bug responsif kartu kategori diperbaiki (11 November 2026)

Laporan pemilik (screenshot HP): kartu kategori Makanan/Minuman di beranda dirender raksasa di HP. **Penyebab terverifikasi dari cascade:** `<img>` punya atribut `height="1254"`; atribut height menjadi presentational hint yang mengalahkan `aspect-ratio` CSS (aspect-ratio hanya berlaku saat height auto), sehingga gambar dirender setinggi 1254px dengan `object-fit: cover` → zoom ekstrem. Perbaikan: `height: auto` ditambahkan ke `.category-card__img` dan `.about-gallery img` (bug sama mengintai di galeri Tentang). Audit seluruh kelas img lain: `.hero-slide__media`, `.category-hero__image`, `.category-panel__image` men-set height via CSS (aman); `menu-card__img` tanpa atribut width/height (aman); `.about-intro/scene/story img` dan `.about-preview__image` sudah punya `height: auto` (aman). Pengaman tambahan dari risiko audit: mega menu desktop dibatasi `max-height: calc(100vh - 85px)` + scroll internal pada `@media (min-width: 801px)` untuk viewport pendek/zoom. Verifikasi: logic-checks, build-menu, git diff, HTTP semuanya bersih. Ukuran render nyata masih perlu dicek ulang pemilik di HP karena browser uji tidak tersedia.

## Refinement V2 (11 November 2026)

Eksekusi master prompt V2 (audit ulang via `docs/05-prd.md` + `docs/10-sumber-lokasi-jam.md`, lalu penyempurnaan tanpa redesign):

- **Copy hero beranda** mengikuti amanat V2: deskripsi diganti menjadi "Temukan kopi favorit, makanan enak, dan alasan sederhana buat kembali ke NAWASENA." Headline "Ngopi, makan, lalu mampir lagi." dipertahankan.
- **Jam operasional**: prompt V2 menulis "Buka setiap hari, 11.00–23.00 WIB" tetapi sumber project hanya mencatat Senin–Jumat. Dikonfirmasi langsung ke pemilik → **ya, buka setiap hari**. Ditulis konsisten di beranda (`index.html`) dan halaman Lokasi: "Buka setiap hari, 11.00–23.00 WIB."; catatan akhir pekan dihapus. Tidak ada overlay jam pada gambar; jam dalam foto tidak disentuh.
- **Mega menu**: jeda penutuan hover diperpanjang 140 → 220 ms di `js/main.js` untuk meredam siklus tutup-buka saat pointer melintasi celah tombol-panel (flicker). Layout kategori-kiri/galeri-kanan, pembatasan tinggi viewport, keyboard (Escape/focusout), dan mekanisme mobile full-screen dipertahankan — sudah sesuai amanat.
- **Hero**: scrim kiri diperkuat sedikit (0.62→0.68, 0.22→0.28) demi keterbacaan headline di atas foto baru yang terang; tanpa mengubah foto. Spacing/typografi hero sudah responsif dari iterasi sebelumnya (clamp + blok mobile khusus).
- **Microinteractions**: `.btn` mendapat hover `translateY(-1px)` dan active `scale(0.98)` (transform saja, tanpa layout shift); kartu sudah punya hover elevation; `prefers-reduced-motion` dimatikan global.
- **Tidak diubah**: foto/video aset, teks di dalam foto, navigasi BERANDA/MENU/TENTANG/LOKASI/RESERVASI, struktur mega menu, jalur reservasi WhatsApp.

Verifikasi pasca-perubahan: `node --check`, logic-checks, whitespace, static-checks HTTP — semuanya bersih (struktur/alt/label/ID PASS enam halaman, nol media hilang, nol tautan rusak). Render visual & feel hover/tap nyata tetap belum terverifikasi (browser uji tidak tersedia di lingkungan ini).

## Risiko responsif yang belum boleh disebut bug terkonfirmasi

1. **Laptop dengan tinggi viewport pendek/zoom:** mega menu desktop `css/style.css:356-393` tidak punya max-height dan scroll internal. Panel berada di bawah header sticky. Harus diuji apakah bagian bawah terpotong di 1366x600, 1280x540, dan zoom 200%.
2. **Tablet 601–800px:** hero tetap memakai konten absolute sampai breakpoint 600px (`css/style.css:741-818,1684-1745`). Tiga CTA bisa membungkus; perlu cek tabrakan teks/header saat font diperbesar atau landscape. Tidak ada klaim bahwa tabrakan sudah terlihat.
3. **Form 401–800px:** tanggal dan jam masih berdampingan; minimum intrinsik input tanggal Safari belum diuji. `min-width:0` dan grid minmax sudah menjadi mitigasi.
4. **Keyboard layar, safe area, landscape, dan kontrol video native:** perlu perangkat nyata. Tidak adanya viewport-fit bukan otomatis bug karena zoom tetap diizinkan dan browser default melindungi safe area; jangan menambah meta/CSS secara membabi buta.
5. **Peta:** embed query alamat belum dibuktikan identik dengan titik bisnis dari tautan pendek lama. Label di halaman sudah jujur. Perlu membuka keduanya berdampingan, tidak menebak koordinat.
6. **Performa tiga video:** total ketiga file sekitar 1,48 MiB. Semua diputar ketika menu terbuka, termasuk panel di luar scroll horizontal HP. Ini sesuai permintaan pengguna; penghematan dengan mem-pause panel offscreen harus dibahas, bukan dianggap bug yang harus diubah diam-diam.

## Matriks responsif dan interaksi

| Lingkungan | Target pemeriksaan | Status |
|---|---|---|
| 320x568 | overflow, judul, form, menu penuh | BELUM TERUJI render |
| 375x812 | HP kecil, tanggal/jam, video 16:9 | BELUM TERUJI render |
| 390x844 dan 430x932 | HP umum/besar, CTA dan footer | BELUM TERUJI render |
| 768x1024 dan 820x1180 | transisi breakpoint, tablet | BELUM TERUJI render |
| 844x390 | landscape HP, scroll menu | BELUM TERUJI render |
| 1024x768 | laptop kecil/transisi desktop | BELUM TERUJI render |
| 1280x720 dan 1366x768 | laptop umum | BELUM TERUJI render |
| 1440x900 | laptop besar | BELUM TERUJI render |
| 200% zoom/font resize | fokus dan clipping | BELUM TERUJI render |
| Chrome + Safari + Android/iOS nyata | native date/time, touch, keyboard, video | BELUM TERUJI perangkat |

Tidak ada klaim zero-overflow, screenshot lulus, atau perangkat lulus hanya karena media query tersedia.

### Checklist klik, dibedakan dari pemeriksaan logika

| Elemen/alur | Bukti yang sudah ada | Yang belum |
|---|---|---|
| Logo, navbar, kategori, footer, anchor reservasi | Semua tujuan internal/ID ditemukan; tidak ada broken internal link | Klik nyata, posisi scroll/fokus |
| Menu mouse | Reproduksi logika hover lalu click menutup | Hover/klik browser dan feel |
| Menu HP, Escape, focus trap | Handler dan inert diperiksa; masalah video teridentifikasi | Focus native, Tab/Shift+Tab, sentuh |
| Video | Source HTTP tersedia, loop/muted/playsinline/controls; logika open/hidden/reduced-motion lolos | Decode, loop mulus, buffering, frame rate |
| Carousel | Dot 3 memilih slide 3; advance membungkus slide 1 pada VM | Geser sentuh, transisi, keterbacaan gambar |
| Form kosong/spasi, tanggal lampau, jumlah invalid | Custom validation dieksekusi dengan mock; jumlah 0/-1/pecahan/unsafe ditolak | Constraint validation native dan pesan browser |
| Pesan WhatsApp | Nomor dan seluruh isian/karakter khusus ter-encode benar; fallback direset setelah edit | Tab dibuka di browser dan handoff aplikasi WhatsApp |
| Maps | iframe diberi title, dimensi, lazy loading, tautan alternatif | Muatan eksternal, pin, navigasi, keyboard keluar iframe |

## Pemeriksaan yang lolos dengan bukti

- **HTTP:** keenam halaman berhasil dimuat.
- **HTTP/sumber:** tidak ada broken internal link atau anchor; semua video menu dan foto yang baru dipakai tersedia. Empat permintaan background tetap gagal, lihat #1.
- **Sumber:** satu h1 dan main per halaman, ID tidak duplikat, seluruh field memiliki label, seluruh img memiliki alt. Gambar produk memiliki CSS aspect-ratio sehingga tidak otomatis dianggap gagal hanya karena width/height HTML tidak ditulis.
- **CLI:** `node --check js/main.js` lolos.
- **CLI:** `node scripts/build-menu.mjs --check --strict` lolos: Makanan 4 item, Minuman 3 item, sinkron tanpa menulis ulang file. Ini memvalidasi CSV/aset katalog, **bukan** membuktikan harga sudah disetujui atau background hero tersedia.
- **CLI:** `git diff --check` lolos.
- **Logika:** form menolak nama spasi, tanggal lampau, dan jumlah orang tidak valid; URL WhatsApp menggunakan `6289530535389`, karakter khusus di-encode, tidak ada submit ke backend.
- **Logika:** semua video dipause ketika tab hidden dan autoplay menghormati reduced motion.
- **Kontras terhitung:** muted pada krem 5,36:1; teks tombol utama 9,56:1; batas input pada putih 5,88:1. Ring di area gelap tidak lolos (#6). Keterbacaan semua posisi di atas foto belum diukur.
- **Konten:** tidak ditemukan testimonial atau statistik pemasaran fiktif. Foto Tentang memakai aset pengguna, bukan mengambil aset TUKU. Alamat/jam punya sumber proyek lama; jadwal akhir pekan tidak dikarang.

## Delivery Gate antislop

Ini laporan audit, bukan serah terima perbaikan. **Gate keseluruhan: TIDAK LULUS**, tanpa mengubah kode agar terlihat lolos.

### Hard Gate

| Aturan | Status | Bukti |
|---|---|---|
| R-02 copy | LULUS | U+2014 diganti `·` pada seluruh title dan label (#15) |
| R-03 mobile | BELUM TERVERIFIKASI penuh | Target sentuh #12 dan hover #13 diperbaiki dari sumber; render/perangkat nyata belum diuji |
| R-17 angka/data | LULUS | Harga dikonfirmasi pemilik: Makanan Rp15.000, Minuman Rp18.000 (#7) |
| R-18 testimonial | LULUS sumber | Tidak ada testimonial fiktif |
| R-23 aset | LULUS sumber | Aset milik pengguna, tidak ada aset baru dibuat audit |
| R-24 navigasi | LULUS tujuan statis | Tidak ada broken internal link/anchor |
| R-25 kontras | BELUM TERVERIFIKASI seluruhnya | Pasangan dasar dihitung; overlay foto perlu render. Fokus bermasalah di R-32 |
| R-26 fungsi | BELUM LULUS penuh | #2–#5, #11 diperbaiki dan lolos logika; feel hover/fokus dan no-JS nyata belum diuji di browser |
| R-27 states | BELUM LULUS penuh | Hidden fallback #5 diperbaiki; video error/loading belum punya pesan khusus |
| R-28 FAQ | TIDAK BERLAKU | Tidak ada FAQ |
| R-32 keyboard | BELUM LULUS penuh | #3, #4, #6 diperbaiki dan lolos logika/hitung; Tab dan kontrol video native belum diuji di browser |
| R-33 patch scripts | LULUS audit ini | Tidak ada source aplikasi diubah; generator menu adalah pipeline konten yang sudah ada, bukan fitur UI ditambal skrip |
| R-34 theme | TIDAK BERLAKU untuk toggle | Situs memakai satu palet hangat tetap; tidak ada toggle rusak. Jangan menambah mode gelap di luar scope |
| R-35 verifikasi | BELUM LULUS | HTTP/logika berhasil, browser tidak berjalan |
| R-36 klaim | LULUS pada audit | Tidak ada skor performa atau konversi fiktif dilaporkan |
| R-37 arah | LULUS sumber | Arah proyek dicatat; akses TUKU yang gagal tidak diklaim berhasil |
| R-38 konten nyata | BELUM LULUS penuh | Harga #7 dan background #1 sudah diperbaiki; #8 ditutup sebagai keputusan pemilik |
| R-39 semantik/interaksi/motion | TIDAK LULUS | Hidden #5, sentuh #12, video trap #3, carousel #8 |
| R-40 mekanisme performa | LULUS sebagian sumber | WebP + srcset #9 (2,86 MiB), lazy loading, dimensi/aspect-ratio; CWV belum diukur |

### Purpose-Gate

| Teknik | Status audit |
|---|---|
| Warna dan font | Tujuan tercatat: meneruskan identitas krem/hijau dan serif editorial, bukan palet AI acak |
| Gradient | Scrim pada hero bertujuan membantu baca; placeholder gradient masih draf #10. Kontras lokal foto belum diverifikasi |
| Ikon/ilustrasi/grid background/glow | Tidak ditemukan tren generik yang perlu dihapus; jangan menciptakan temuan palsu |
| Arrows | Mayoritas dipakai tautan arah katalog, bukan semua tombol. Tidak otomatis gagal |
| Glass/shadow/radius | Header blur satu permukaan; shadow dropdown membedakan lapisan; radius konsisten. Pil pill pada tombol/tab bukan alasan mendesain ulang seluruh situs |
| Cards | Kartu produk seragam sesuai struktur katalog, bukan feature grid filler |
| Motion | Video dan carousel pilihan pengguna; #8 konflik aksesibilitas perlu keputusan. Menu masuk 200ms dan kategori hover memiliki tujuan, tidak semuanya harus dianimasikan |

### Liveliness dan craftsmanship

- Identitas sudah lebih spesifik melalui foto Nawasena, produk, warna, dan tipografi. Tidak direkomendasikan mengganti desain menjadi template SaaS baru.
- Ritme Tentang sudah bervariasi dari intro dua kolom, foto suasana lebar, dan cerita proses. Kualitas visual final belum bisa dinilai tanpa render.
- Placeholder kategori beranda dan copy struktural masih membuat hasil terasa draf (#10, #16).
- C-1 intentionality: alasan mayor tersedia di docs; C-2 functional completeness belum lolos #2–#5; C-3 composition cukup terarah tetapi #16; C-4 resilience belum lolos/teruji; C-5 evidence terhambat harga #7.

## Motion: batas penilaian

Tidak menambahkan rekomendasi animasi baru: prioritasnya mengatasi interaksi/fokus, bukan membuat seluruh halaman bergerak. Token timing/kurva dapat dirapikan belakangan, bukan blocker utama. Transisi slideshow 850ms adalah gerak marketing yang disengaja dan tidak dinilai salah hanya karena melebihi 300ms. Width transition indikator dan header backdrop-filter layak diprofilkan bila ada jank, tetapi belum ada bukti dropped frames sehingga tidak dipresentasikan sebagai bug performa pasti.

## Urutan yang disarankan

1. Pilih #1–#6 untuk perbaikan teknis yang paling jelas.
2. Konfirmasi pemilik untuk #7 dan keputusan autoplay #8.
3. Rapikan #9–#16 sesuai nomor yang disetujui.
4. Jalankan browser di terminal lokal yang dapat membuka Chrome dan uji matriks HP/laptop, zoom, keyboard, serta Maps. Uji satu perangkat Android/iOS nyata sebelum menyatakan responsif penuh.

Tidak ada perubahan source dan tidak ada nomor otomatis dianggap disetujui. Tunggu pilihan pengguna.

## Menjalankan ulang bukti

```sh
node plans/audit-2026-11-11/logic-checks.mjs
node scripts/build-menu.mjs --check --strict
node --check js/main.js
git diff --check
```

Untuk HTTP, jalankan server dari root proyek di satu terminal:

```sh
python3 -m http.server 8769 --bind 127.0.0.1
```

Di terminal lain:

```sh
python3 plans/audit-2026-11-11/static-checks.py
```

Skrip HTTP sengaja menampilkan 404 sebagai temuan, bukan menyembunyikannya atau mengubah aset. Skrip Node menandai kasus REPRODUCED sebagai reproduksi bug saat ini, bukan bukti bahwa bug sudah diperbaiki.

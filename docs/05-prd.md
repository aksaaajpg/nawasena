# PRD — Website Katalog NAWASENA

**Versi:** 0.1 (draft)
**Tanggal:** 10 November 2026
**Status:** Draft untuk direview pemilik dan dosen. Belum final.
**Pemilik produk:** `TBD`
**Pembuat:** `TBD`

Dokumen terkait:

- `docs/00-brief.md` — latar belakang dan batasan proyek
- `docs/01-content-checklist.md` — daftar konten dan aset yang harus dikumpulkan
- `docs/02-owner-interview.md` — pertanyaan untuk pemilik
- `docs/03-references.md` — referensi visual
- `docs/04-sitemap.md` — struktur halaman dan navigasi

---

## 1. Ringkasan produk

NAWASENA adalah kedai kopi UMKM yang menjual makanan dan minuman. Website ini adalah
**katalog statis resmi** yang bisa dibagikan lewat tautan Instagram, WhatsApp, dan QR Code
di kedai.

Pengunjung bisa melihat menu, harga, foto, dan informasi kedai. Website **bukan toko
online**: tidak ada akun, keranjang, pembayaran, atau reservasi. Semua transaksi tetap
dilakukan langsung di kedai.

## 2. Latar belakang dan masalah

Asumsi awal yang perlu divalidasi ke pemilik:

- Menu dan harga masih tersebar di media sosial dan percakapan WhatsApp.
- Calon pengunjung sulit melihat pilihan menu beserta harga dalam satu tempat.
- Belum ada satu tautan resmi yang bisa dipakai untuk QR Code di kedai.

Masalah ini **belum dianggap fakta** sampai dikonfirmasi lewat wawancara pemilik dan
3–5 pelanggan.

## 3. Tujuan

### Tujuan utama

Membuat calon pengunjung bisa memahami menu, harga, dan lokasi NAWASENA dalam waktu
kurang dari satu menit, lalu datang langsung ke kedai.

### Tujuan sekunder

- Menjadi satu tautan resmi untuk bio Instagram, WhatsApp, dan QR Code di kedai.
- Mengurangi pertanyaan berulang tentang menu dan jam buka.
- Menjadi proyek tugas kuliah yang menunjukkan proses riset, perancangan, implementasi,
  dan pengujian.

### Ukuran keberhasilan

| Area | Metrik | Target | Sumber data |
|---|---|---|---|
| Bisnis | Kunjungan website per bulan | `TBD` | Analitik |
| Bisnis | Jumlah scan QR / klik tautan | `TBD` | Analitik |
| Bisnis | Berkurangnya pertanyaan menu di WhatsApp | `TBD` | Pemilik |
| Tugas kuliah | Responsif di 360 px, tablet, desktop | Lulus | QA |
| Tugas kuliah | Struktur HTML semantik dan aksesibilitas dasar | Lulus | QA |
| Tugas kuliah | Bukti pengujian dan dokumentasi | Lengkap | QA |

Angka target belum ditetapkan karena belum ada baseline. Jangan mengarang target.

## 4. Pengguna dan kebutuhan

| Segmen | Kebutuhan utama | Momen pemakaian |
|---|---|---|
| Pelanggan di kedai | Melihat menu dan harga dengan cepat | Scan QR di meja |
| Calon pengunjung | Menilai apakah tertarik datang | Klik tautan dari Instagram atau pencarian |
| Pelanggan lama | Mengecek menu terbaru | Membuka tautan yang disimpan |

Prioritas perangkat: **HP lebih dulu**, lalu tablet dan desktop.

## 5. Scope MVP

### Termasuk

- Beranda.
- Halaman Menu sebagai pintu masuk kategori.
- Halaman Makanan dan Minuman terpisah.
- Kartu menu: foto, nama, harga, deskripsi singkat.
- Informasi kedai: alamat, jam buka, kontak, tautan lokasi.
- Navbar dengan mega menu kategori dan media.
- Hero slideshow berisi foto dan video di Beranda.
- Tampilan responsif.
- Satu sumber data menu yang mudah diperbarui.

### Tidak termasuk

- Login, akun pelanggan, dan panel admin.
- Keranjang, checkout, pembayaran, dan pengiriman.
- Reservasi meja dan pemesanan lewat WhatsApp.
- Ulasan pelanggan, loyalty, chatbot, dan notifikasi.
- Sistem stok real-time.
- Multi-bahasa.
- Blog atau artikel.

Penambahan fitur di luar daftar ini harus lewat keputusan scope baru dan pembaruan PRD.

## 6. Struktur halaman

| URL | Halaman | Tujuan |
|---|---|---|
| `/` | Beranda | Mengenalkan kedai dan mengarahkan ke menu |
| `/menu/` | Menu | Memilih Makanan atau Minuman |
| `/menu/makanan/` | Makanan | Menampilkan seluruh menu makanan |
| `/menu/minuman/` | Minuman | Menampilkan seluruh menu minuman |
| `/tentang/` | Tentang | Cerita dan nilai kedai |
| `/lokasi/` | Lokasi | Alamat, jam buka, kontak, dan Maps |

## 7. Alur utama

### Alur 1 — Dari QR di kedai

```text
Scan QR → Beranda → Lihat Menu → pilih Makanan/Minuman → lihat harga → kembali ke meja
```

### Alur 2 — Dari Instagram

```text
Klik tautan bio → Beranda → paham suasana dan menu → Lihat Lokasi → buka Maps
```

### Alur 3 — Pelanggan lama

```text
Buka tautan tersimpan → Menu → cek menu terbaru → datang ke kedai
```

Semua alur harus selesai tanpa login dan tanpa halaman pembayaran.

## 8. Kebutuhan fungsional

Prioritas memakai label:

- **Wajib** — harus ada di MVP.
- **Sebaiknya** — penting, tapi bisa menyusul jika konten belum ada.
- **Opsional** — boleh ditunda.

### 8.1 Global dan navigasi

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-G01 | Logo/wordmark di kiri membuka Beranda | Wajib |
| FR-G02 | Tautan Beranda, Menu, Tentang, Lokasi tampil di header desktop | Wajib |
| FR-G03 | Menu membuka panel lebar berisi tautan Makanan, Minuman, dan tiga kartu media | Wajib |
| FR-G04 | Panel menu bisa ditutup dengan Escape, klik di luar, atau tombol tutup | Wajib |
| FR-G05 | Di HP, tombol menu membuka layar penuh berisi navigasi dan media | Wajib |
| FR-G06 | Halaman aktif ditandai secara visual dan lewat `aria-current` | Wajib |
| FR-G07 | Footer berisi menu utama, identitas, dan tautan penting | Wajib |
| FR-G08 | Announcement bar tampil di semua halaman kecuali Beranda | Sebaiknya |
| FR-G09 | Semua halaman memakai `lang="id"` dan judul halaman yang unik | Wajib |

### 8.2 Beranda

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-H01 | Hero memakai media layar penuh sebagai latar | Wajib |
| FR-H02 | Hero menyediakan dua slide foto dan satu slide video | Wajib |
| FR-H03 | Ketiga slide Beranda menggunakan gambar dan bergeser otomatis setiap 5 detik; tidak ada durasi khusus video | Wajib |
| FR-H04 | Ada kontrol panah, titik slide, dan tombol jeda | Wajib |
| FR-H05 | Autoplay berhenti saat fokus keyboard masuk dan saat tab tidak aktif | Wajib |
| FR-H06 | Autoplay mati jika `prefers-reduced-motion: reduce` | Wajib |
| FR-H07 | Slide bisa digeser dengan swipe di layar sentuh | Sebaiknya |
| FR-H08 | Navbar transparan menumpang di atas hero, lalu menjadi solid setelah scroll | Wajib |
| FR-H09 | Hero berisi nama/positioning, satu kalimat, dan tombol Lihat Menu | Wajib |
| FR-H10 | Dua kartu kategori besar: Makanan dan Minuman | Wajib |
| FR-H11 | Menu unggulan 3–4 item hanya tampil jika pemilik menentukannya | Sebaiknya |
| FR-H12 | Ringkasan Tentang dan Lokasi tampil di Beranda | Wajib |

Catatan: video adalah bagian desain yang diminta. Kalau file video belum tersedia saat
rilis, slide video memakai poster sampai aset asli masuk; hero tetap bisa rilis dengan foto.

### 8.3 Menu (pintu masuk)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-M01 | Halaman berisi dua panel besar: Makanan dan Minuman | Wajib |
| FR-M02 | Setiap panel berisi foto, judul, satu kalimat, dan tautan | Wajib |
| FR-M03 | Di desktop berbentuk split-screen; di HP menjadi dua kartu bertumpuk | Wajib |

### 8.4 Halaman Makanan dan Minuman

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-C01 | Setiap halaman punya judul, deskripsi singkat, dan hero foto | Wajib |
| FR-C02 | Switcher Makanan/Minuman selalu terlihat | Wajib |
| FR-C03 | Kartu menu menampilkan foto, nama, harga, dan deskripsi | Wajib |
| FR-C04 | Harga memakai format `Rp15.000` | Wajib |
| FR-C05 | Semua item tampil tanpa tombol Load More | Wajib |
| FR-C06 | Tidak ada tombol beli, keranjang, atau pesan | Wajib |
| FR-C07 | Jika kategori kosong, tampil pesan yang jelas | Sebaiknya |
| FR-C08 | Di akhir halaman ada tautan ke kategori satunya | Sebaiknya |

### 8.5 Tentang

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-T01 | Menampilkan cerita singkat dari pemilik | Wajib |
| FR-T02 | Menampilkan foto kedai atau tim | Wajib |
| FR-T03 | Visi/misi hanya tampil jika pemilik memberikannya | Opsional |
| FR-T04 | Tidak ada klaim sejarah yang belum diverifikasi | Wajib |

### 8.6 Lokasi

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-L01 | Alamat lengkap | Wajib |
| FR-L02 | Jam buka per hari | Wajib |
| FR-L03 | Tautan Google Maps | Wajib |
| FR-L04 | Nomor WhatsApp resmi | Wajib |
| FR-L05 | Fasilitas hanya tampil jika sudah dikonfirmasi | Opsional |
| FR-L06 | Metode pembayaran hanya tampil jika sudah dikonfirmasi | Opsional |

## 9. Kebutuhan konten dan data

### Prinsip

- Semua konten berasal dari pemilik atau sumber resmi.
- Tidak boleh mengarang menu, harga, alamat, jam buka, nomor telepon, atau sejarah.
- Placeholder harus diberi label jelas dan tidak boleh terbit di produksi.

### Data menu

| Field | Wajib | Catatan |
|---|---|---|
| Nama item | Ya | Sesuai nama resmi |
| Kategori | Ya | Makanan atau Minuman |
| Harga | Ya | Format `Rp15.000` |
| Deskripsi | Tidak | Maksimal 1–2 kalimat |
| Foto | Ya | Minimal 1200 px sisi terpanjang |
| Varian | Tidak | Panas/dingin, ukuran, level gula |
| Status | Tidak | Selalu ada / musiman / habis |

### Foto

- Foto menu, hero, dan interior berasal dari pemilik.
- Butuh izin menampilkan foto.
- Tidak memakai foto dari internet tanpa hak pakai.
- Nama file mengikuti nama item agar mudah dirawat.

### Video

- Format MP4 H.264.
- Durasi 5–10 detik, loop mulus.
- 1280×720 atau 1920×1080.
- Tanpa audio atau audio dimatikan.
- Ukuran di bawah 5 MB.
- Jika video belum ada, hero memakai foto saja; slide video tidak dipaksakan.

### Informasi kedai

- Alamat lengkap dan patokan.
- Jam buka per hari, termasuk hari libur.
- WhatsApp, Instagram, dan tautan Maps.
- Fasilitas dan metode pembayaran yang sudah dikonfirmasi.

## 10. Kebutuhan non-fungsional

| ID | Kebutuhan | Target |
|---|---|---|
| NFR-01 | Responsif | Mulai lebar 360 px sampai desktop |
| NFR-02 | Aksesibilitas | Fokus keyboard terlihat, alt text, kontras memadai, skip link |
| NFR-03 | Performa | Gambar dioptimalkan, lazy load di bawah lipatan, tanpa library berat |
| NFR-04 | SEO dasar | Judul unik, meta description, heading semantik, URL bersih |
| NFR-05 | Teknologi | HTML + CSS; JavaScript hanya untuk interaksi yang perlu |
| NFR-06 | Hosting | Static hosting gratis (Netlify, Vercel, atau GitHub Pages) |
| NFR-07 | Perawatan | Data menu mudah diperbarui tanpa mengubah struktur halaman |
| NFR-08 | Privasi | Tidak ada form, cookie iklan, atau pelacakan sebelum disetujui |

Target Lighthouse awal: **Performance ≥ 90** dan **Accessibility ≥ 90** di mobile,
diukur setelah aset asli masuk. Angka ini target, bukan jaminan.

## 11. Arah desain

| Aspek | Arah |
|---|---|
| Struktur | Kopi Ketje — navbar lebar, hero media, panel menu |
| Tipografi & fotografi | Blue Bottle Coffee — editorial, tenang, foto dominan |
| Mobile | % Arabica — sederhana, sedikit elemen, navigasi jelas |
| Palet sementara | Krem `#f7f2e9`, tinta `#1f1c19`, hijau `#2f4a3a` |
| Font sementara | Georgia untuk display, system sans untuk body |

Warna, font, dan logo belum final. Perubahan desain tidak boleh mengubah scope.

## 12. Kriteria penerimaan

Website dianggap siap rilis jika:

- [ ] Enam halaman dapat dibuka lewat HTTP tanpa 404.
- [ ] Tidak ada teks placeholder yang tersisa.
- [ ] Semua item menu punya nama, harga, dan foto resmi.
- [ ] Harga memakai format yang konsisten.
- [ ] Navigasi desktop dan mobile bisa dipakai dengan keyboard.
- [ ] Mega menu bisa ditutup dengan Escape dan klik di luar.
- [ ] Hero slider berjalan otomatis, bisa dijeda, dan tidak berjalan saat reduced motion.
- [ ] Tidak ada overflow horizontal di lebar 360 px.
- [ ] Semua gambar punya alt text yang sesuai.
- [ ] Alamat, jam buka, WhatsApp, dan Maps sudah diverifikasi pemilik.
- [ ] Izin foto dan publikasi sudah ada.
- [ ] Uji di Safari/Chrome mobile dan desktop dicatat.
- [ ] Website sudah online di domain/hosting yang disetujui.

## 13. Asumsi

- Pemilik bersedia memberikan data menu, harga, foto, dan info kedai.
- Pemilik memberi izin publikasi foto dan informasi kontak.
- Hanya ada dua kategori: Makanan dan Minuman.
- Bahasa Indonesia saja.
- Tidak ada CMS; pembaruan menu dilakukan lewat `content/menu.csv` lalu build script.
- Video adalah bagian desain yang diminta, tetapi ketersediaan file bergantung pemilik.
  Jika belum ada, hero memakai foto atau poster sampai aset masuk.
- Pembayaran dan reservasi tetap dilakukan di luar website.

## 14. Pertanyaan terbuka

1. Apakah halaman Tentang dan Lokasi sebaiknya digabung?
2. Apakah QR di kedai langsung membuka `/menu/` atau Beranda?
3. Siapa yang memperbarui harga setelah website online?
4. Apakah ada domain yang diinginkan?
5. Apakah logo, foto, dan video sudah tersedia dan boleh dipublikasikan?
6. Apa tujuan dan ukuran keberhasilan yang disepakati dengan pemilik?
7. Berapa tenggat tugas kuliah dan seperti apa rubrik penilaiannya?
8. Apakah menu unggulan di Beranda diperlukan?
9. Apakah video suasana kedai benar-benar tersedia?

## 15. Status implementasi prototipe

Prototipe sudah dibuat mendahului PRD. Status di bawah adalah kondisi saat PRD versi ini
disusun, bukan tanda bahwa requirement sudah final.

Hasil audit lengkap ada di `docs/06-audit-prd.md`. Setelah perbaikan Tahap A dan
pembersihan copy internal: 29 requirement pass, 4 partial, 6 fail, 0 gap, dan 3 opsional.
Temuan P0/P1 harus diselesaikan sebelum menambah fitur baru. Paket permintaan konten
untuk pemilik ada di `docs/07-owner-content-request.md`.

| Area | Status | Catatan |
|---|---|---|
| Struktur 6 halaman | Ada | Sudah diaudit; temuan Tahap A diperbaiki |
| Navbar + mega menu | Ada | Focus trap mobile ada; belum diuji di perangkat |
| Hero slideshow | Ada | Foto masih placeholder; video baru poster |
| Halaman menu | Ada | Dibangun dari `content/menu.csv`; data resmi belum ada |
| Tentang dan Lokasi | Ada | Empty state yang jelas; konten menunggu pemilik |
| Responsif | Sebagian | Perlu uji di perangkat asli |
| Aksesibilitas | Sebagian | Perbaikan Tahap A selesai; belum diuji browser |
| Konten asli | Belum | Menunggu pemilik |
| Deploy | Belum | Hosting belum ditentukan |

## 16. Langkah berikutnya

1. Review PRD ini bersama pemilik dan dosen.
2. Kirim `docs/07-owner-content-request.md` ke pemilik.
3. Isi bagian `TBD` di brief dan PRD.
4. Lengkapi checklist konten dan `content/menu.csv`.
5. Jalankan `node scripts/build-menu.mjs` setelah data menu masuk.
6. Perbaiki temuan P0/P1 yang tersisa: konten, video, footer, dan QA.
7. Ganti placeholder dengan data dan aset asli.
8. Uji di HP, tablet, dan desktop.
9. Deploy.

## 17. Riwayat perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.1 | 10 Nov 2026 | Draft awal berdasarkan keputusan yang sudah diambil |

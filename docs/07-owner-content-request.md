# Paket Permintaan Konten & Aset — NAWASENA

**Tanggal:** 10 November 2026
**Untuk:** Pemilik NAWASENA
**Tujuan:** Mengumpulkan data dan aset resmi agar website bisa mengganti seluruh
placeholder, lolos `--strict`, dan masuk QA rilis.

Dokumen ini adalah paket operasional. Checklist lengkap tetap ada di
`docs/01-content-checklist.md`. Jangan mengisi data perkiraan atau memakai foto dari
internet tanpa izin.

---

## 1. Minimum yang dibutuhkan sebelum website bisa terbit

| Prioritas | Kebutuhan | Dampak jika belum ada |
|---|---|---|
| P0 | Daftar menu final + harga resmi | Halaman kategori hanya menampilkan empty state |
| P0 | Foto setiap item menu | Kartu menu memakai placeholder “Foto menyusul” |
| P0 | Alamat, jam buka, WhatsApp, tautan Maps | Halaman Lokasi dan footer belum lengkap |
| P0 | Izin publikasi foto, alamat, dan nomor telepon | Website tidak boleh terbit |
| P0 | Logo resmi | Identitas masih berupa wordmark teks |
| P1 | Foto hero dan suasana kedai | Hero masih memakai gradien contoh |
| P1 | Video suasana 5–10 detik | Slide video hanya menampilkan poster |
| P1 | Cerita singkat kedai | Halaman Tentang masih berupa empty state |
| P2 | Favicon, OG image, domain, hosting | Website belum punya identitas digital lengkap |

---

## 2. Data menu — `content/menu.csv`

Buka `content/menu.csv` dengan Excel, Numbers, atau Google Sheets. Jangan mengubah
nama kolom. Simpan kembali sebagai **CSV dengan pemisah koma**, bukan titik koma.

| Kolom | Wajib | Aturan |
|---|---|---|
| `nama_item` | Ya | Nama resmi item, tanpa singkatan yang tidak dipahami pelanggan |
| `kategori` | Ya | Harus `Makanan` atau `Minuman` |
| `harga` | Ya | Angka saja, tanpa `Rp`, titik, atau spasi. Contoh: `15000` |
| `deskripsi` | Tidak | 1–2 kalimat. Apit dengan tanda kutip jika ada koma |
| `varian` | Tidak | Contoh: `Hot/Ice`, `Original/Spicy`, `Regular/Large` |
| `tersedia` | Tidak | `ya` atau `tidak`. Kosong dianggap `ya` |
| `foto` | Ya saat rilis | Path relatif di `assets/images/`, misalnya `menu/minuman/americano-ice.png`; tanpa URL |
| `catatan` | Tidak | Catatan internal, tidak tampil di website |

Contoh format — **jangan disalin sebagai data asli**:

```csv
nama_item,kategori,harga,deskripsi,varian,tersedia,foto,catatan
Contoh Item,Minuman,15000,"Deskripsi singkat, boleh ada koma",Hot/Ice,ya,minuman-contoh.jpg,
```

Yang perlu dikonfirmasi pemilik:

- [ ] Daftar item yang masih dijual, bukan menu lama.
- [ ] Harga resmi per item.
- [ ] Varian dan status ketersediaan.
- [ ] Siapa yang berwenang mengubah harga.
- [ ] 3–4 item unggulan untuk section Beranda (opsional, bisa menyusul).

Setelah CSV diisi, jalankan:

```sh
node scripts/build-menu.mjs
node scripts/build-menu.mjs --strict
```

`--strict` akan gagal jika masih ada kategori kosong atau file foto yang belum ada.
Itu memang gerbang rilis, bukan error.

---

## 3. Foto

### Spesifikasi

| Jenis | Ukuran minimal | Rasio | Format |
|---|---|---|---|
| Foto menu | 1200 px sisi terpanjang | 1:1 atau 4:3 | JPG, PNG, atau WebP |
| Foto hero | 2000 px sisi terpanjang | 16:9 atau 3:2 | JPG atau WebP |
| Foto interior/tim | 1600 px sisi terpanjang | 3:2 atau 4:3 | JPG atau WebP |
| Logo | Vektor SVG diutamakan | — | SVG atau PNG transparan |

- Kirim file asli, bukan screenshot atau hasil kompresi berulang.
- Hindari filter berat, watermark, dan foto yang terlalu gelap.
- Pastikan foto menu benar-benar item yang dijual.
- Jangan memakai foto dari Google Images, Pinterest, Instagram, atau akun lain tanpa izin.

### Daftar foto yang dibutuhkan

- [ ] Satu foto untuk setiap item menu.
- [ ] Dua sampai tiga foto hero: suasana kedai, minuman, dan makanan.
- [ ] Dua sampai tiga foto interior.
- [ ] Foto tim atau proses penyajian (opsional).
- [ ] Logo versi gelap dan versi terang.

### Aturan nama file

Gunakan huruf kecil, tanda hubung, dan nama yang jelas:

```text
menu/makanan/chicken-katsu.jpg
menu/minuman/americano-ice.jpg
suasana-interior-01.jpg
logo-nawasena-putih.svg
```

Hindari:

```text
IMG_20261110_123456.jpg
foto baru (1).png
```

Taruh foto menu di `assets/images/menu/makanan/` atau `assets/images/menu/minuman/`
sesuai kategori. Foto latar dan foto kedai tetap di luar folder menu; logo di
`assets/logo/`. Path di kolom `foto` harus sama persis dengan lokasi file relatif
terhadap `assets/images/`.

---

## 4. Video

Spesifikasi yang dibutuhkan:

| Hal | Ketentuan |
|---|---|
| Durasi | 5–10 detik |
| Format | MP4, codec H.264 |
| Resolusi | 1920 × 1080 (landscape) |
| Frame rate | 24–30 fps |
| Ukuran | Di bawah 5 MB |
| Audio | Tidak perlu; akan dimatikan |
| Isi | Suasana kedai, penyajian kopi, atau gerakan kamera yang tenang |
| Hindari | Teks, watermark, transisi berlebihan, gerakan kamera yang terlalu cepat |

Nama file: `nawasena-loop.mp4`. Taruh di `assets/video/`.

Jika video belum tersedia, ada dua pilihan yang harus diputuskan pemilik:

1. Tetap tampilkan poster sampai video ada, atau
2. Hapus slide video sementara agar tidak terlihat seperti video yang belum selesai.

---

## 5. Informasi kedai

Isi data berikut. Jangan dikira-kira.

| Data | Isi |
|---|---|
| Nama resmi brand | |
| Alamat lengkap | |
| Patokan lokasi | |
| Jam buka Senin–Kamis | |
| Jam buka Jumat | |
| Jam buka Sabtu–Minggu | |
| Hari libur / jam khusus | |
| Nomor WhatsApp aktif | |
| Instagram | |
| TikTok / Facebook (opsional) | |
| Email (opsional) | |
| Tautan Google Maps titik kedai | |
| Fasilitas (parkir, Wi-Fi, toilet, musala, dll.) | |
| Metode pembayaran | |
| Menerima rombongan / reservasi? | |
| Nama pengelola yang menjawab pesan | |

Untuk tautan Maps, buka titik kedai di Google Maps, pilih **Bagikan**, lalu kirim
tautan yang muncul. Jangan membuat tautan dari alamat perkiraan.

---

## 6. Identitas merek

- [ ] Logo versi gelap (SVG atau PNG transparan).
- [ ] Logo versi terang.
- [ ] Favicon.
- [ ] Kode warna brand (HEX), jika sudah ada.
- [ ] Font yang diizinkan atau disukai.
- [ ] Tagline resmi.
- [ ] Deskripsi singkat NAWASENA, 2–3 kalimat.
- [ ] Penulisan nama yang benar: `NAWASENA` atau bentuk lain.

Warna dan font saat ini masih sementara. Jika belum ada brand guideline, website bisa
memakai arah visual yang sekarang, tetapi keputusan akhir tetap dari pemilik.

---

## 7. Cerita dan konten tambahan

### Cerita kedai

Tulis 150–300 kata atau jawab pertanyaan berikut:

- Sejak kapan NAWASENA berdiri, dan siapa pendirinya?
- Siapa yang mengelola sehari-hari?
- Apa yang membuat NAWASENA berbeda dari kedai lain?
- Siapa pelanggan yang biasa datang?
- Apa hal yang paling ingin dikenal orang tentang kedai ini?

### Nilai kedai (opsional)

Tiga hal yang ingin ditonjolkan, misalnya bahan, tempat, dan harga. Setiap poin cukup
1–2 kalimat.

### Konten lain (opsional)

- [ ] Testimoni pelanggan, dengan izin yang bersangkutan.
- [ ] Promo atau event rutin.
- [ ] Pertanyaan yang sering ditanyakan pelanggan.
- [ ] Foto atau cerita proses penyajian.

---

## 8. Izin publikasi

Website tidak akan diterbitkan sebelum izin ini jelas. Pemilik bisa mengirim pernyataan
berikut lewat WhatsApp atau email:

> Saya, [nama], pemilik NAWASENA, memberikan izin kepada [nama developer] untuk
> menampilkan foto, video, alamat, nomor WhatsApp, dan informasi kedai yang saya kirim
> untuk website NAWASENA. Saya menyatakan memiliki hak atau izin atas foto dan video
> yang saya kirim, dan menyetujui informasi tersebut ditampilkan di website.

Yang perlu dikonfirmasi:

- [ ] Izin menampilkan alamat dan nomor telepon.
- [ ] Izin menampilkan foto produk dan foto kedai.
- [ ] Izin menampilkan video.
- [ ] Lisensi font dan aset ilustrasi.
- [ ] Nama yang boleh dicantumkan sebagai kredit foto, jika diperlukan.

---

## 9. Domain dan hosting

| Hal | Isi |
|---|---|
| Domain yang diinginkan | |
| Registrar / pemilik akun domain | |
| Hosting atau platform deploy | |
| Email admin | |
| Akses Google Business Profile | |
| Siapa yang menyetujui konten final | |

Jika belum diputuskan, tulis “belum diputuskan”. Jangan membeli domain atau menaruh URL
domain di website sebelum ada persetujuan.

---

## 10. Pesan siap kirim ke pemilik

> Halo Pak/Bu, saya sedang menyiapkan website katalog NAWASENA. Saat ini struktur
> website sudah siap, tetapi menu, foto, dan informasi kedai masih perlu data resmi
> dari pemilik agar tidak ada isi karangan.
>
> Saya perlu:
> 1. Daftar menu final beserta harga, varian, dan status ketersediaan.
> 2. Foto asli untuk setiap menu, suasana kedai, dan logo.
> 3. Alamat lengkap, jam buka, nomor WhatsApp, Instagram, dan tautan Google Maps.
> 4. Cerita singkat kedai dan 3–4 menu unggulan.
> 5. Izin untuk menampilkan foto, alamat, dan nomor WhatsApp di website.
>
> Format pengisian menu dan spesifikasi foto/video sudah saya siapkan. Bisa diisi
> bertahap; yang penting jangan dikira-kira. Kalau ada file foto asli, lebih baik
> dikirim lewat Google Drive atau tautan file, bukan kompresi WhatsApp.
>
> Terima kasih.

---

## 11. Setelah data masuk

1. Isi `content/menu.csv` dan taruh foto di `assets/images/`.
2. Jalankan `node scripts/build-menu.mjs`.
3. Jalankan `node scripts/build-menu.mjs --strict` sampai lulus.
4. Ganti placeholder di Beranda, Tentang, Lokasi, dan footer.
5. Aktifkan video dan ganti poster jika file video sudah ada.
6. Ganti logo, favicon, dan metadata.
7. Uji 360 px, 390 px, 768 px, dan 1440 px di Chrome dan Safari.
8. Minta persetujuan akhir pemilik sebelum deploy.

---

## 12. Ringkasan file yang harus dikumpulkan

| File / data | Tempat |
|---|---|
| `menu.csv` terisi | `content/menu.csv` |
| Foto menu dan suasana | `assets/images/` |
| Logo | `assets/logo/` |
| Video | `assets/video/nawasena-loop.mp4` |
| Font berlisensi | `assets/fonts/` |
| Izin publikasi | Dokumen ini atau pesan tertulis |
| Data alamat/jam/kontak | Dokumen ini |

Jika ada yang belum jelas, tanyakan sebelum mengisi. Lebih baik menunda satu bagian
daripada menerbitkan data yang salah.

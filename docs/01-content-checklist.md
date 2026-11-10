# Checklist Konten & Aset — NAWASENA

**Tujuan:** memastikan semua bahan website berasal dari pemilik dan sudah diverifikasi sebelum dipublikasikan.

**Cara pakai:** ubah `[ ]` menjadi `[x]` jika sudah siap. Tulis status di kolom catatan.

**Paket siap kirim:** format CSV, spesifikasi foto/video, template izin, dan pesan
WhatsApp ada di `docs/07-owner-content-request.md`.

| Status | Arti |
|---|---|
| `[ ]` | Belum ada |
| `[~]` | Ada, tapi belum diverifikasi |
| `[x]` | Siap dipublikasikan |

---

## A. Identitas merek

- [ ] Nama resmi brand: `TBD`
- [ ] Tagline / kalimat singkat: `TBD`
- [ ] Logo versi gelap (PNG transparan atau SVG)
- [ ] Logo versi terang
- [ ] Favicon
- [ ] Warna brand resmi (kode HEX)
- [ ] Font yang diizinkan / disukai
- [ ] Deskripsi singkat NAWASENA (2–3 kalimat)

## B. Menu dan harga

Gunakan `content/menu.csv` untuk mengumpulkan data.

- [ ] Daftar menu final (tidak ada item yang sudah tidak dijual)
- [ ] Kategori setiap item: Makanan atau Minuman
- [ ] Harga resmi per item
- [ ] Deskripsi singkat per item (boleh kosong jika tidak perlu)
- [ ] Varian yang tersedia (contoh: panas/dingin, ukuran, level gula)
- [ ] Status ketersediaan: `ya` atau `tidak` di CSV; detail musiman tulis di kolom catatan
- [ ] Item unggulan yang ingin ditonjolkan
- [ ] Konfirmasi siapa yang berwenang mengubah harga

## C. Foto dan video

- [ ] Foto setiap item menu
- [ ] Foto hero / suasana kedai
- [ ] Foto interior
- [ ] Foto tim atau proses penyajian (opsional)
- [ ] Izin tertulis atau lisan dari pemilik foto
- [ ] Nama file foto sesuai nama item
- [ ] Resolusi minimal 1200 px untuk foto menu dan 2000 px untuk foto hero

**Aturan:** jangan memakai foto dari internet, Google Images, atau akun lain tanpa izin.

### Video (opsional, tetapi diminta PRD)

- [ ] Video suasana kedai 5–10 detik
- [ ] Format MP4 H.264, landscape 1920 × 1080
- [ ] Ukuran di bawah 5 MB, tanpa audio atau teks
- [ ] Nama file `nawasena-loop.mp4` di `assets/video/`
- [ ] Izin menampilkan video

Jika video belum ada, putuskan apakah slide video tetap berupa poster atau dihapus
sementara.

## D. Informasi kedai

- [ ] Alamat lengkap
- [ ] Patokan lokasi
- [ ] Jam buka per hari (termasuk hari libur)
- [ ] Nomor telepon / WhatsApp resmi
- [ ] Tautan Google Maps titik kedai
- [ ] Fasilitas: parkir, Wi-Fi, toilet, musala, smoking area, dan lain-lain
- [ ] Metode pembayaran: tunai, QRIS, transfer, e-wallet
- [ ] Apakah menerima rombongan / reservasi di luar website

## E. Kontak dan media sosial

- [ ] Instagram resmi
- [ ] TikTok resmi
- [ ] Facebook (jika ada)
- [ ] Nomor WhatsApp yang aktif
- [ ] Email (opsional)
- [ ] Nama pengelola akun yang menjawab pesan

## F. Legal dan izin

- [ ] Izin menampilkan alamat dan nomor telepon
- [ ] Izin menampilkan foto produk dan foto kedai
- [ ] Lisensi font yang dipakai
- [ ] Lisensi aset ilustrasi atau ikon
- [ ] Kebijakan privasi (jika nanti ada form)

## G. Teknis

- [ ] Domain yang diinginkan
- [ ] Akses hosting / akun deployment
- [ ] Alamat email untuk administrasi
- [ ] Akses Google Maps / Google Business Profile
- [ ] Rencana pembaruan konten: siapa, kapan, lewat cara apa

## H. Konten tambahan (opsional)

- [ ] Cerita singkat berdirinya NAWASENA
- [ ] Visi / misi (jika memang ada)
- [ ] Testimoni pelanggan (dengan izin)
- [ ] Promo atau event rutin
- [ ] Pertanyaan yang sering ditanyakan pelanggan

---

## Ringkasan blocker

Isi bagian ini setelah checklist di atas selesai.

| Yang belum ada | Dampak ke website | Penanggung jawab | Target selesai |
|---|---|---|---|
| `TBD` | `TBD` | `TBD` | `TBD` |

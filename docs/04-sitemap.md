# Sitemap & Struktur Halaman — NAWASENA

**Versi:** 0.1
**Keputusan:** Makanan dan Minuman dipisah menjadi halaman sendiri agar tiap kategori punya ruang visual yang cukup.

---

## 1. Struktur halaman

```text
/                       Beranda
/menu                   Menu — pintu masuk kategori
/menu/makanan           Makanan
/menu/minuman           Minuman
/tentang                Tentang
/lokasi                 Lokasi
```

## 2. Alasan dipisah

- Setiap kategori punya hero foto dan tipografi sendiri, jadi terasa seperti halaman editorial, bukan daftar panjang.
- Pelanggan tidak perlu scroll jauh untuk sampai ke Minuman.
- Halaman Makanan dan Minuman bisa punya deskripsi dan urutan menu yang berbeda.
- Halaman `/menu` tetap ada sebagai pintu masuk, supaya QR di kedai tidak memihak salah satu kategori.

## 3. Navigasi

**Desktop:**

```text
Logo · Beranda · Menu (mega menu) · Tentang · Lokasi
```

Navbar membentang penuh dari tepi kiri ke tepi kanan tanpa container.

Di **Beranda**, header menempel transparan di atas slideshow layar penuh dan berubah
menjadi krem setelah halaman digeser. Halaman lain memakai header krem solid dengan
announcement bar.

**Mobile:**

- Logo + tombol menu bulat.
- Tombol membuka menu layar penuh: Beranda, Makanan, Minuman, Tentang, Lokasi.
- Di halaman kategori, ada switcher `Makanan | Minuman` yang selalu terlihat.
- Mega menu memiliki tiga kartu media: satu video dan dua foto suasana kedai.

**Footer:**

- Menu utama.
- Alamat singkat, jam buka.
- WhatsApp, Instagram, tautan Maps.

## 4. Isi setiap halaman

### Beranda `/`

1. Hero slideshow layar penuh: dua foto dan satu video suasana kedai sebagai latar,
   navbar transparan di atasnya, judul, satu kalimat, tombol **Lihat Menu**.
   Bergeser otomatis tiap 6 detik, dengan kontrol jeda, panah, dan titik slide.
2. Dua kartu kategori besar: **Makanan** dan **Minuman**.
3. Menu unggulan (3–4 item) — hanya jika pemilik sudah menentukan unggulannya.
4. Tentang singkat.
5. Lokasi dan jam buka.
6. Footer.

### Menu `/menu`

1. Judul dan kalimat pembuka singkat.
2. Dua panel/kartu besar: **Makanan** dan **Minuman**.
3. Masing-masing berisi foto, judul, satu kalimat, dan tautan.

Halaman ini boleh dibuat seperti **split screen**: Makanan di kiri, Minuman di kanan. Di HP menjadi dua kartu bertumpuk.

### Makanan `/menu/makanan`

1. Hero foto makanan.
2. Judul **Makanan** + deskripsi singkat.
3. Switcher kategori.
4. Grid kartu menu: foto, nama, harga, deskripsi singkat.
5. Tautan ke Minuman di bagian akhir.

### Minuman `/menu/minuman`

Sama seperti Makanan, dengan foto dan konten minuman.

### Tentang `/tentang`

1. Cerita singkat NAWASENA.
2. Foto kedai atau tim.
3. Visi/misi — hanya jika pemilik memberikannya.
4. Nilai atau hal yang membedakan — hanya jika terverifikasi.

### Lokasi `/lokasi`

1. Alamat lengkap.
2. Jam buka.
3. Tautan Google Maps.
4. Nomor WhatsApp.
5. Fasilitas — hanya jika sudah dikonfirmasi.

## 5. Alur pengunjung

**Dari QR di kedai:**

```text
Scan QR → /menu → pilih Makanan atau Minuman → lihat item dan harga
```

**Dari Instagram:**

```text
Tautan di bio → Beranda → Lihat Menu → pilih kategori
```

**Dari pencarian Google:**

```text
Hasil pencarian → /menu/makanan atau /menu/minuman → lihat item
```

## 6. Aturan halaman menu

- Tampilkan **semua item**. Jangan pakai tombol "Load More".
- Harga memakai format `Rp15.000`, bukan `IDR 15K`.
- Setiap kartu wajib punya nama dan harga. Foto boleh menyusul dengan placeholder yang jelas.
- Tidak ada tombol "Beli", "Pesan", atau "Checkout".
- Di halaman kategori, pengguna harus selalu bisa pindah ke kategori lain tanpa kembali ke Beranda.
- Jika kategori masih kosong, tampilkan pesan yang jelas — bukan halaman error.

## 7. Yang belum diputuskan

- QR di kedai mengarah ke `/menu` atau langsung ke salah satu kategori.
- Apakah Tentang dan Lokasi digabung menjadi satu halaman.
- Berapa jumlah item final per kategori.
- Apakah menu unggulan di Beranda diperlukan.

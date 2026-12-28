# Folder Konten

Tempat menaruh data dan aset mentah dari pemilik NAWASENA.

Panduan lengkap untuk meminta data ke pemilik ada di
`docs/07-owner-content-request.md`.

## File

- `menu.csv` — satu-satunya sumber data menu. Buka dengan Excel, Numbers, atau Google Sheets.
- `assets/logo/` — logo asli (SVG atau PNG transparan).
- `assets/images/` — foto menu dan foto kedai.
- `assets/video/nawasena-loop.mp4` — video suasana kedai, jika tersedia.
- `assets/fonts/` — font berlisensi, jika ada.

## Kolom `menu.csv`

| Kolom | Wajib | Isi |
|---|---|---|
| `nama_item` | Ya | Nama resmi item |
| `kategori` | Ya | `Makanan` atau `Minuman` |
| `harga` | Ya | Angka rupiah, misalnya `15000`; script menulis `Rp15.000` |
| `deskripsi` | Tidak | Maksimal 1–2 kalimat; apit dengan tanda kutip jika ada koma |
| `varian` | Tidak | Contoh: `Hot/Ice`, `Original/Spicy` |
| `tersedia` | Tidak | `ya` atau `tidak`; kosong dianggap `ya` |
| `foto` | Ya saat rilis | Path relatif di `assets/images/`, misalnya `menu/makanan/burger.webp` atau `menu/minuman/matcha.webp` |
| `catatan` | Tidak | Catatan internal; tidak ditampilkan di website |

Contoh format (jangan disalin sebagai data asli):

```csv
nama_item,kategori,harga,deskripsi,varian,tersedia,foto,catatan
Contoh Item,Minuman,15000,"Deskripsi singkat, boleh ada koma",Hot/Ice,ya,minuman-contoh.jpg,
```

## Aturan penamaan file

Simpan foto kartu menu di `assets/images/menu/makanan/` atau
`assets/images/menu/minuman/` sesuai kategori. Foto lain di luar folder menu bisa
dipakai untuk latar dan bagian lain situs. Nama file yang sudah ada boleh dipakai;
untuk file baru, gunakan huruf kecil, tanda hubung, dan nama yang jelas.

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

## Membangun halaman menu

Setelah `menu.csv` diisi:

```sh
node scripts/build-menu.mjs
```

Script menulis kartu menu ke `menu/makanan/index.html` dan `menu/minuman/index.html`
di antara marker `BEGIN MENU` dan `END MENU`. Jangan mengedit bagian itu manual.
Script juga membangun `js/menu-data.js`, katalog yang dipakai keranjang dan
formulir reservasi. Setelah mengubah harga, ketersediaan, atau item di CSV,
jalankan generator agar kartu menu dan keranjang tetap sinkron.

Perintah lain:

```sh
node scripts/build-menu.mjs --check    # cek halaman sudah sinkron dengan CSV
node scripts/build-menu.mjs --strict   # gagal jika foto belum ada atau kategori kosong
```

`--strict` dipakai sebelum rilis. Tanpa `--strict`, item tanpa foto tetap dibuat dengan
placeholder “Foto menyusul” dan build memberi peringatan.

## Sebelum rilis

1. Hapus semua baris contoh dari `menu.csv`.
2. Pastikan setiap item punya kategori, harga, dan foto resmi.
3. Cocokkan path foto di kolom `foto` dengan file di `assets/images/`.
4. Simpan foto asli (jangan kirim lewat kompresi WhatsApp jika ada file aslinya).
5. Jalankan `node scripts/build-menu.mjs --strict`.
6. Minta konfirmasi pemilik bahwa semua data boleh dipublikasikan.

# Folder Video

Taruh video suasana kedai di sini dengan nama:

```text
nawasena-loop.mp4
```

## Spesifikasi yang disarankan

- Format MP4 (H.264).
- Durasi 5–10 detik dengan loop yang mulus.
- Resolusi 1280×720 atau 1920×1080.
- Tanpa audio, atau audio akan dimatikan otomatis.
- Ukuran di bawah 5 MB agar halaman tetap cepat.

## Setelah video tersedia

Ada dua tempat yang memakai video: slide kedua hero Beranda dan panel mega menu di
setiap halaman. Keduanya masih memakai poster contoh.

### 1. Hero Beranda

Buka `index.html`, cari elemen `<video class="hero-slide__media">`, lalu:

1. Aktifkan baris `<source>` yang saat ini dikomentari.
2. Tambahkan `autoplay muted loop playsinline` pada elemen `<video>`.
3. Pastikan `poster` memakai frame pertama video.

JavaScript slider akan memutar video hanya saat slide video aktif dan menjeda video
saat slide lain ditampilkan.

### 2. Mega menu

Buka `index.html`, `menu/index.html`, `menu/makanan/index.html`,
`menu/minuman/index.html`, `tentang/index.html`, dan `lokasi/index.html`.
Cari elemen `<video class="mega-media__video">`, lalu:

1. Aktifkan baris `<source>` yang saat ini dikomentari.
2. Tambahkan `autoplay muted loop playsinline` pada elemen `<video>`.
3. Ganti poster dengan frame pertama video.

Poster saat ini memakai:

```text
/assets/images/hero-video-poster.jpg
```

Ganti dengan frame pertama video agar tidak ada kedipan saat video dimuat.

## Jika ingin memakai foto saja

### Hero Beranda

Ganti elemen `<video>...</video>` di slide kedua dengan:

```html
<img class="hero-slide__media" src="/assets/images/foto-suasana.jpg" alt="Suasana NAWASENA">
```

Hapus juga elemen `.hero-slide__play` dan label "Contoh video" pada slide tersebut.

### Mega menu

Ganti elemen `<video>...</video>` dengan:

```html
<img class="mega-media__img" src="/assets/images/foto-suasana.jpg" alt="Suasana NAWASENA">
```

Layout tidak perlu diubah.

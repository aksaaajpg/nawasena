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

1. Buka header di setiap halaman.
2. Aktifkan kembali baris `<source>` yang saat ini dikomentari.
3. Tambahkan atribut berikut pada elemen `<video>`:

```html
autoplay muted loop playsinline
```

Poster saat ini memakai:

```text
/assets/images/mega-poster.jpg
```

Ganti poster dengan frame pertama video agar tidak ada kedipan saat video dimuat.

## Jika ingin memakai foto saja

Ganti elemen `<video>...</video>` dengan:

```html
<img class="mega-media__video" src="/assets/images/foto-suasana.jpg" alt="Suasana NAWASENA">
```

Layout tidak perlu diubah.

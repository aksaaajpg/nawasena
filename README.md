# NAWASENA — Website Katalog dan Reservasi Coffee Shop

Project akhir mata kuliah Desain Web: website katalog digital dan reservasi untuk Nawasena Coffee Shop di Tanjung Bintang, Lampung Selatan. Website membantu pengunjung melihat menu dan harga, mengetahui informasi kedai, memilih pesanan, serta mengajukan reservasi melalui WhatsApp.

## Identitas kelompok

Program Studi S1 Informatika · Kelas IF 25CX · Universitas Teknokrat Indonesia

| Nama | NPM |
| --- | --- |
| Alfi Aksa Mullah | 25312007 |
| Seno Ajie Pangestu | 25312060 |
| Dini Khoiriyah | 25312021 |
| Azzahra Nur Isnaini | 25312013 |

## Fitur utama

- Beranda dengan slideshow dan navigasi responsif.
- Katalog makanan dan minuman dari data CSV.
- Keranjang pesanan dengan perhitungan total serta penyimpanan lokal.
- Formulir reservasi dan ringkasan pesanan yang diteruskan melalui WhatsApp.
- Halaman Tentang dan Lokasi, termasuk informasi kedai dan petunjuk arah.

## Teknologi

HTML5, CSS3, JavaScript, dan CSV. Website berjalan sebagai situs statis, tanpa database atau akun pengguna. Keranjang menggunakan `localStorage`.

## Cara menjalankan website

1. Clone atau unduh repository ini.

   ```bash
   git clone https://github.com/aksaaajpg/nawasena.git
   cd nawasena
   ```

2. Jalankan server lokal dari direktori proyek (Python 3 diperlukan).

   ```bash
   python3 -m http.server 8000
   ```

3. Buka [http://localhost:8000](http://localhost:8000) pada browser.

> Jangan membuka `index.html` langsung sebagai file lokal, karena website menggunakan path absolut untuk CSS, JavaScript, dan aset. Alternatif: gunakan VS Code dengan ekstensi Live Server dari direktori proyek.

## Struktur proyek

```text
nawasena/
├── index.html
├── menu/
│   ├── index.html
│   ├── makanan/index.html
│   └── minuman/index.html
├── tentang/index.html
├── lokasi/index.html
├── css/style.css
├── js/
│   ├── main.js
│   ├── cart.js
│   └── menu-data.js
├── assets/
├── content/menu.csv
├── scripts/
└── docs/
```

## Memperbarui katalog

Data menu dikelola melalui `content/menu.csv`. Untuk membangun ulang katalog setelah data diperbarui, gunakan Node.js dari direktori proyek:

```bash
node scripts/build-menu.mjs
node scripts/build-menu.mjs --check
```

Dokumen perancangan dan pengembangan tersedia di folder `docs/`. Website ini adalah purwarupa untuk project akhir; reservasi dan pesanan baru terkonfirmasi setelah pihak kedai membalas pesan WhatsApp.

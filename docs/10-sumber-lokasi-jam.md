# Sumber lokasi dan jam buka

Data disalin atas permintaan pengguna dari proyek lama `/Users/user/ nawasena web  2`.

- Alamat: `index.html`, bagian `[data-site-address]`, dan `js/site-config.js`.
- Jam buka: `index.html`, bagian `[data-site-hours]`: Senin–Jumat pukul 11.00–23.00 WIB. Array `openingHours` di konfigurasi kosong; contoh dalam komentar bukan data operasional.
- Google Maps: tautan `https://maps.app.goo.gl/cmVgaHNjzP486TU88?g_st=iw` dari kedua sumber tersebut.
- Sabtu, Minggu, dan hari libur tidak memiliki jadwal di sumber. Situs mengarahkan pengunjung untuk menanyakan ke kedai, tidak menyatakan tutup atau buka.
- Nomor WhatsApp lama tidak diambil; situs tetap memakai `089530535389`, sesuai nomor terbaru dari pengguna.

Data diterapkan di ringkasan beranda dan halaman Lokasi. Placeholder peta diganti tautan Google Maps yang bersumber dari proyek lama, tanpa menebak koordinat atau menyematkan peta dari alamat yang belum diverifikasi.

Tampilan mengikuti komponen, palet, dan tipografi situs yang sudah ada. Tidak ada aset visual atau animasi baru. Arah formulir/informasi tetap ENERGY 1 / RHYTHM 2 / MOTION 1.

## Peta embed

Atas persetujuan pengguna, halaman Lokasi kini memiliki iframe Google Maps tanpa API key. Query memakai nama dan alamat kedai dari proyek lama. Tautan pendek resmi gagal diakses dari lingkungan kerja (timeout/DNS), sehingga koordinat atau place ID tidak ditebak. Keterangan di halaman membedakan peta berdasarkan alamat dari tombol titik lokasi resmi.

Iframe memakai lazy loading, judul yang menjelaskan isi, dimensi tetap untuk menghindari pergeseran layout, dan tinggi responsif 320–480px. Bingkai memakai radius dan palet situs agar menyatu dengan komponen informasi, tanpa dekorasi atau animasi baru. Pesan bantuan dan tombol Maps tetap tampil jika embed tidak bisa dimuat. Embed memuat layanan pihak ketiga Google.

Pemeriksaan sumber: URL HTTPS berparameter query alamat, tanpa API key, iframe memiliki judul/dimensi/loading lazy, dan tombol resmi dipertahankan. Muatan Google dan ketepatan titik pada hasil pencarian belum bisa diverifikasi; audit browser bukan PASS penuh.

Pemeriksaan dilakukan melalui sumber dan server HTTP lokal. Tujuan eksternal Google Maps serta tampilan/klik browser belum diverifikasi.

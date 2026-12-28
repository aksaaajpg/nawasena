# Tentang dan video menu

## Arah dan sumber

Permintaan: mengambil referensi TUKU, memakai foto yang disiapkan di `assets/images/tentang/`, dan tiga video menu milik pengguna.

Situs TUKU mengembalikan HTTP 429 pada kedua alamat yang dicoba. Halaman referensi belum bisa diverifikasi langsung. Interpretasi sementara memakai arah editorial hangat dari referensi proyek yang sudah ada, bukan salinan halaman TUKU.

ENERGY 2 / RHYTHM 2 / MOTION 1 untuk halaman Tentang. Menu menampilkan video sesuai permintaan pengguna, tanpa animasi dekoratif tambahan.

- Krem dan hijau tua tetap memakai token situs agar identitas tidak berubah.
- Judul serif besar menghubungkan cerita dengan gaya editorial NAWASENA yang sudah ada; teks isi tetap memakai sans-serif agar mudah dibaca.
- Pengantar dua kolom, foto suasana lebar, lalu foto proses dan teks menyajikan urutan minuman, suasana, dan penyiapan makanan tanpa kartu dekoratif.
- Foto `02-tiga-minuman.png`, `07-booth-nawasena.png`, dan `08-tim-burger.png` sudah diperiksa secara visual; teks hanya menjelaskan menu dan aktivitas yang tampak, tanpa sejarah, nama tim, atau klaim baru.
- Cuplikan Tentang di beranda juga memakai foto tim asli, menggantikan placeholder.

## Video

Semua enam halaman memakai tiga panel 16:9 dengan sumber:

1. `menu_suasana1.mp4`, 1280x720, durasi 5,40 detik.
2. `menu_suasana2.mp4`, 1280x720, durasi 4,30 detik.
3. `menu_suasana3.mp4`, 1280x720, durasi 4,07 detik.

Resolusi dan durasi diperiksa dari metadata MP4. File sumber tidak diubah.

Ketiganya diputar lewat JavaScript saat menu dibuka, memakai `loop`, `muted`, dan `playsinline`. Video berhenti saat menu ditutup/tab disembunyikan untuk menghemat sumber daya; akan diputar kembali saat dibuka. Preferensi reduced motion menghentikan autoplay. Kontrol native tetap tersedia untuk jeda atau mulai secara manual, termasuk jika browser menolak autoplay. Pemutaran mulus tanpa jeda pada perangkat nyata belum diverifikasi.

## Pemeriksaan

- PASS: `node --check js/main.js`.
- PASS: `git diff --check`.
- PASS: pemeriksaan metadata menunjukkan ketiga sumber benar-benar 16:9.
- PASS: server HTTP lokal menyajikan keenam halaman; pemeriksaan HTML memastikan setiap panel memakai ketiga sumber video yang ada, atribut loop/muted/playsinline/controls, dan rasio 16:9. Foto Tentang yang baru dipakai tersedia dan memiliki alt serta dimensi.
- Ditemukan referensi lama yang hilang pada halaman menu: `/assets/images/backgroud_makanan.png` dan `/assets/images/backgroud_minuman.png`. Bukan sumber tiga panel video dan tidak diubah dalam pekerjaan ini.
- Pemeriksaan browser dicoba dengan Chrome lokal melalui Playwright, tetapi Chrome berhenti saat startup dengan SIGABRT. Tidak ada screenshot atau bukti klik browser yang berhasil; jangan mengklaim playback, layout responsif, atau konsol browser sudah lolos.
- Skrip Playwright disiapkan untuk foto, overflow lima breakpoint, loop di akhir video, menu desktop/HP, Escape, reduced motion, serta tautan reservasi.
- Delivery Gate belum lengkap karena verifikasi browser terhambat.

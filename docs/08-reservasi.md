# Reservasi WhatsApp

Nomor dari pemilik proyek: 089530535389. Tujuan internasional: `6289530535389`.

Formulir berada di `/#reservasi`, dapat dicapai melalui navigasi semua halaman serta tombol beranda. Pengunjung wajib memilih minimal satu produk sebelum melanjutkan reservasi. Pesan berisi nama, tanggal, jam, jumlah orang, daftar pesanan, total harga, dan catatan opsional. Pengunjung tetap harus mengirim pesan sendiri di WhatsApp dan menunggu konfirmasi kedai.

## Keputusan desain

- Krem, hijau tua, dan font yang sudah ada dipertahankan agar fitur tetap menyatu dengan Nawasena.
- ENERGY 1 / RHYTHM 2 / MOTION 1: teks penjelasan di kiri, formulir di kanan, bertumpuk pada HP; tanpa animasi tambahan.
- Garis pemisah dan jarak antarkolom memisahkan tugas reservasi dari katalog tanpa kartu dekoratif, ilustrasi, atau aset baru.
- Input bersudut kecil membedakan isian dari tombol aksi; tombol memakai gaya situs yang sudah ada.
- Tidak menetapkan jam buka atau batas kapasitas meja karena data belum tersedia. Tanggal dan jam adalah permintaan, bukan slot tersedia.
- Validasi menolak nama kosong/spasi, waktu lampau, jumlah orang bukan bilangan bulat positif, dan keranjang kosong. Catatan dibatasi 500 karakter.
- Tautan pesan tetap ditampilkan setelah submit sebagai alternatif jika tab WhatsApp diblokir. Perubahan isian atau keranjang akan menyembunyikan tautan lama.

## Pemeriksaan

- PASS, kontras teks sekunder pada latar krem: 5.36:1, dihitung dengan pemeriksa WCAG.
- PASS, kontras tombol putih pada hijau tua: 9.56:1, dihitung dengan pemeriksa WCAG.
- Pemeriksaan sumber: label terlihat dan terhubung, fokus memakai indikator situs, input minimal 48px, pesan status memakai live region, pesan WhatsApp dienkode, tautan eksternal memakai noopener/noreferrer.
- Skrip uji Playwright disiapkan untuk validasi, tujuan WhatsApp, tautan alternatif, keyboard, menu HP, tautan lintas halaman, dan overflow pada lima lebar layar.
- Uji browser belum berjalan: Chromium tidak terpasang; unduhan gagal dengan `ENOTFOUND cdn.playwright.dev`. Tampilan, klik, dan konsol belum terverifikasi. Delivery Gate belum lengkap, bukan PASS penuh.
- Tidak mengirim pesan WhatsApp atau menguji konfirmasi dari kedai.

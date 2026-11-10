# Referensi Visual & UX — NAWASENA

Referensi dipakai untuk **mempelajari pola**, bukan untuk disalin. Jangan mengambil aset, foto, ilustrasi, teks, atau kode dari situs mana pun.

---

## Pilihan utama — cukup tiga

| Peran | Website | Alasan memilih | Yang diambil |
|---|---|---|---|
| **Utama: struktur & isi** | [Kopi Ketje](https://kopiketje.com) | Kedai kopi lokal, punya cabang di Lampung, dan model kontennya paling dekat dengan kebutuhan NAWASENA | Pola kategori menu, kartu produk + harga, halaman About, info lokasi, kontak |
| **Kedua: tipografi & foto** | [Blue Bottle Coffee](https://bluebottlecoffee.com) | Disiplin visual tinggi: banyak ruang kosong, hierarki teks jelas, foto produk bersih | Skala judul, spacing, cara menampilkan foto produk |
| **Ketiga: kesederhanaan & mobile** | [% Arabica](https://arabica.coffee) | Minimal, fokus ke produk, nyaman dibuka di HP | Navigasi ringkas, penggunaan whitespace, satu fokus per layar |

**Aturan:** jangan memakai lebih dari tiga referensi utama. Terlalu banyak referensi membuat desain tidak konsisten.

**Cadangan:** [TUKU](https://www.tuku.coffee/id) hanya jika butuh ide layout hero atau panel foto. Bukan referensi utama lagi.

## Catatan tentang Kopi Ketje

Kopi Ketje dipakai sebagai **referensi struktur dan model konten**, bukan referensi visual.

**Ambil:**

- Menu dipisah per kategori, dengan tab/pilihan kategori yang terlihat.
- Kartu produk berisi nama, foto, dan harga.
- Halaman About berisi cerita brand, visi/misi, dan foto.
- Halaman Store/Lokasi berisi alamat, jam, dan tautan Maps.
- Kontak dan media sosial terlihat jelas di footer.

**Jangan ambil:**

- Gaya visualnya. Situs ini terasa seperti template lama (footer masih 2019), jadi jangan dijadikan patokan tampilan.
- Store locator banyak cabang. NAWASENA hanya satu lokasi.
- Tombol unduh aplikasi iOS/Android.
- Section News, Event, dan Promo jika pemilik belum punya isinya.
- Tombol "Load More" jika menu hanya sedikit. Tampilkan semua item.
- Format harga "IDR 15K". Untuk pelanggan lokal, pakai "Rp15.000".

---

## 1. Daftar referensi

| Situs | Yang diambil | Yang tidak diambil |
|---|---|---|
| [Kopi Ketje](https://kopiketje.com) | Kategori menu, kartu produk + harga, struktur About, info lokasi, kontak | Gaya visual template lama, store locator multi-cabang, tombol aplikasi |
| [TUKU](https://www.tuku.coffee/id) | Layout panel berdampingan, tab kategori, foto besar, ritme section, nuansa hangat | Aset, ilustrasi, copy, dan kode |
| [Blue Bottle Coffee](https://bluebottlecoffee.com) | Tipografi tenang, banyak ruang kosong, foto produk yang bersih | Struktur e-commerce dan harga |
| [% Arabica](https://arabica.coffee) | Tampilan minimal, keberanian memakai ruang kosong | Kesan terlalu premium |
| [Stumptown Coffee](https://www.stumptowncoffee.com) | Storytelling dan layout editorial | Terlalu banyak teks |
| [Tanamera](https://tanameracoffee.com) | Konteks lokal Indonesia, struktur menu dan info lokasi | — |
| [Anomali](https://anomalicoffee.com) | Navigasi menu yang sederhana, identitas lokal | — |

## 2. Referensi pola dan UX

| Sumber | Kegunaan |
|---|---|
| [Godly](https://godly.website) | Inspirasi layout dan interaksi modern |
| [Land-book](https://land-book.com) | Referensi landing page per industri |
| [Mobbin](https://mobbin.com) | Pola navigasi dan menu di perangkat mobile |
| [Baymard](https://baymard.com) | Prinsip UX katalog dan navigasi |
| [NN/g](https://www.nngroup.com) | Prinsip keterbacaan, hierarki, dan aksesibilitas |

## 3. Cara memakai referensi

1. Pilih **satu** referensi utama untuk struktur.
2. Pilih **satu** referensi untuk tipografi dan warna.
3. Ambil prinsipnya, lalu terjemahkan dengan identitas NAWASENA.
4. Jangan menyalin layout persis, apalagi aset dan teks.
5. Setelah desain jadi, cek: apakah masih terasa seperti NAWASENA, bukan seperti tiruan?

## 4. Tiga arah visual yang bisa dipertimbangkan

Belum dipilih. Keputusan diambil setelah logo dan foto terkumpul.

### A. Hangat dan editorial

- Palet: krem, cokelat, aksen warna brand.
- Tipografi: sans-serif tegas untuk judul, serif untuk aksen.
- Foto besar, sudut kecil, banyak ruang kosong.
- Cocok untuk: kedai dengan foto suasana yang kuat.
- Risiko: terasa generik jika foto kurang bagus.

### B. Bersih dan modern

- Palet: putih, hitam, satu warna aksen.
- Tipografi: sans-serif dengan hierarki tegas.
- Grid rapi, garis tipis, sedikit dekorasi.
- Cocok untuk: brand yang ingin terlihat rapi dan terpercaya.
- Risiko: bisa terasa dingin dan kurang personal.

### C. Lokal dan ekspresif

- Palet: warna berani, kontras tinggi.
- Tipografi: judul besar, gaya poster.
- Ilustrasi ringan dan bahasa yang santai.
- Cocok untuk: kedai dengan karakter anak muda.
- Risiko: sulit dijaga konsisten dan bisa cepat terasa usang.

## 5. Yang harus diputuskan sebelum coding

- [ ] Arah visual final.
- [ ] Palet warna dan tipografi.
- [ ] Gaya foto (rasio, pencahayaan, latar).
- [ ] Gaya tombol, kartu menu, dan navigasi.
- [ ] Apakah memakai ilustrasi atau tidak.

## 6. Lembar kerja referensi

Isi tabel ini sebelum mendesain. Tujuannya memaksa kita menulis **apa yang diambil**, bukan sekadar "bagus".

| Bagian halaman | Referensi | Yang diambil | Adaptasi untuk NAWASENA |
|---|---|---|---|
| Hero beranda | TUKU | Foto besar, judul singkat, satu tombol utama | Foto kedai asli, judul dan tombol sesuai identitas |
| Menu | Kopi Ketje | Tab kategori + daftar produk | Tab Makanan / Minuman, data dari `content/menu-template.csv` |
| Kartu menu | Blue Bottle | Foto bersih, harga tidak mendominasi | Foto rasio tetap, nama + harga yang mudah dipindai |
| Navigasi HP | % Arabica | Menu ringkas, sedikit item | Brand + tombol menu sederhana |
| Cerita | Kopi Ketje | Cerita brand, visi/misi, foto | Cerita singkat dari pemilik, bukan karangan |
| Lokasi | Kopi Ketje | Alamat, jam buka, tautan Maps | Satu lokasi NAWASENA, tanpa store locator |

**Cara mengisi:**

1. Buka referensi di desktop dan HP.
2. Screenshot hanya bagian yang relevan.
3. Tulis alasan: "kenapa bagian ini bagus" dan "apa yang harus diubah agar cocok untuk NAWASENA".
4. Simpan board referensi di Figma, Pinterest, atau folder pribadi — bukan di folder yang akan dipublikasikan.

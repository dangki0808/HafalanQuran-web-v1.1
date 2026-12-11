# Hafalan Qur'an (versi HTML) v1.1

Aplikasi latihan hafalan Al-Qur'an untuk pemula dari Kuttab Raudhah Nabawiyah. Semuanya HTML, CSS, dan JavaScript biasa, tanpa server khusus.

## Isi folder
- `index.html` : halaman utama aplikasi
- `app.js`, `style.css` : logika dan tampilan
- `data/quran.js` : teks Al-Qur'an (Tanzil Utsmani) dan terjemahan Kemenag
- `font/` : huruf Amiri Quran
- `img/` : logo KRN dan ikon
- `manifest.webmanifest`, `sw.js` : supaya bisa dipasang di layar utama dan dibuka tanpa internet
- `lisensi/` : lisensi teks, terjemahan, dan huruf

## Cara 1: buka langsung di komputer
1. Ekstrak ZIP.
2. Klik dua kali `index.html` (buka dengan Chrome, Edge, atau Firefox).

Semua latihan jalan. Suara qari jalan kalau komputer terhubung internet. Fitur "pasang di layar utama" dan mode offline (service worker) **tidak aktif** kalau dibuka langsung dari file seperti ini. Itu batasan browser, bukan kerusakan.

## Cara 2: pasang di hosting (disarankan, supaya bisa dibuka di iPhone dan Android)
Upload **seluruh isi folder** (bukan ZIP-nya) ke hosting statis apa pun yang memakai **https**, misalnya:
- **GitHub Pages**: buat repository baru, upload semua file, lalu buka Settings → Pages → pilih branch `main` → Save. Alamatnya jadi `https://namaanda.github.io/nama-repo/`.
- **Netlify Drop** (app.netlify.com/drop): seret folder hasil ekstrak ke halaman itu.
- Hosting sekolah atau cPanel: upload ke folder `public_html/hafalan/` misalnya.

Setelah di-hosting:
- **iPhone (Safari)**: buka alamatnya → tombol Bagikan → **Tambahkan ke Layar Utama**.
- **Android (Chrome)**: buka alamatnya → menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
- Setelah dibuka sekali, aplikasi bisa dipakai **tanpa internet**. Suara qari tetap butuh internet.

## Catatan
- Suara qari (Al-Husary Muallim, Al-Husary, Al-Minshawi, Mishary Alafasy) diputar dari EveryAyah.com.
- Progres hafalan disimpan di browser masing-masing perangkat. Pakai menu **Info → Cadangan progres** untuk memindahkannya.
- Kalau file aplikasi diperbarui di hosting, ubah nama `CACHE` di `sw.js` (misalnya `hafalan-quran-v1.2`) supaya perangkat mengambil versi baru.
- Teks Arab: Tanzil Quran Text (Uthmani), © Tanzil Project, CC BY 3.0, https://tanzil.net. Terjemahan: Kemenag RI 2019 (via QuranEnc / quran-cloud, CC BY-SA 4.0).
- Tetap setorkan hafalan kepada guru agar tajwidnya benar.

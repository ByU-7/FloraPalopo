# FloraPalopo 🌿

FloraPalopo adalah aplikasi web toko tanaman hias modern bersistem *Single Page Application* (SPA) dengan antarmuka yang dinamis, minimalis, dan sangat *user-friendly*. Aplikasi ini dibuat khusus untuk mempermudah pecinta tanaman menemukan koleksi terbaik, sekaligus menyediakan sistem manajemen inventaris dan pesanan yang komprehensif bagi pengelola toko.

## ✨ Fitur Utama

### Untuk Pelanggan (Publik)
- **Katalog Tanaman Interaktif:** Pencarian *real-time* dan penyaringan (filter) kategori (Indoor, Outdoor, Sukulen, Bunga, Herbal).
- **Mode Gelap (Dark Mode):** Pengalaman berbelanja yang nyaman di mata dengan mode terang maupun gelap yang elegan.
- **Keranjang Belanja:** Sistem keranjang untuk menambahkan, mengubah jumlah, dan menghapus produk sebelum *checkout*.
- **Autentikasi Aman:** Pendaftaran (Register) dan Masuk (Login) pelanggan yang aman.
- **Pesanan Saya:** Pelanggan dapat memantau status pesanan (Menunggu, Diproses, Selesai) secara langsung melalui navigasi praktis.
- **Desain Modern:** Memanfaatkan CSS murni dengan mikro-animasi (*hover effects*, *glassmorphism*, *scroll spy*, *scroll reveal*).

### Untuk Pengelola (Admin Dashboard)
- **Ringkasan (Overview):** Melacak metrik pendapatan, total penjualan, dan grafik penjualan sederhana.
- **Manajemen Inventaris:** Menambah, mengubah, dan menghapus data tanaman. Termasuk unggah gambar tanaman dengan pratinjau instan (*live preview*).
- **Manajemen Pesanan:** Melihat semua pesanan masuk dari pelanggan dan memperbarui status pesanan tersebut.

## 🛠️ Teknologi yang Digunakan

Aplikasi FloraPalopo ini dibangun tanpa *framework* yang berat, namun tetap menjaga arsitektur yang modern dan ringan:
- **Frontend:** HTML5, Vanilla JavaScript, dan CSS Murni (CSS Variables, Flexbox, CSS Grid).
- **Backend:** Node.js dipadukan dengan Express.js.
- **Database:** SQLite3 (sangat ringan dan portabel tanpa perlu konfigurasi *server* database).
- **Autentikasi & Keamanan:** Express Session untuk manajemen sesi dan Bcrypt.js untuk *hashing* kata sandi.

## 🚀 Cara Menjalankan Aplikasi Secara Lokal

Pastikan Anda sudah menginstal **Node.js** di komputer Anda.

1. Buka terminal atau *command prompt*.
2. Arahkan ke direktori proyek ini:
   ```bash
   cd florapalopo
   ```
3. Instal semua dependensi yang dibutuhkan:
   ```bash
   npm install
   ```
4. Jalankan aplikasi (server akan menyala):
   ```bash
   npm run dev
   ```
   Atau
   ```bash
   node server.js
   ```
5. Buka peramban (browser) Anda dan akses `http://localhost:3000`.

## ⚙️ Akun Uji Coba Default

Ketika server dijalankan pertama kali, sistem akan secara otomatis membuat akun admin bawaan (jika belum ada).
- **Email:** admin@florapalopo.id
- **Kata Sandi:** admin123

## 🎨 Menyesuaikan Tampilan (Customization)

Proyek ini menggunakan *CSS Variables* untuk kemudahan kustomisasi tema. Untuk mengubah warna dasar, radius tombol, dan komponen visual utama, Anda cukup memodifikasi nilai variabel di dalam elemen `:root` pada file:
- `public/style.css` (Halaman utama)
- `public/login.css` (Halaman login)
- `public/dashboard.css` (Dashboard admin)

*(Untuk panduan visual lebih lanjut mengenai variabel apa saja yang dapat diubah, silakan lihat dokumen Customization Map jika tersedia).*

---
Dibuat dengan ❤️ untuk kemajuan toko tanaman lokal.

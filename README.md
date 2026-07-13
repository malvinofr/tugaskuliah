# Eco-Share

Eco-Share adalah platform web responsive peminjaman barang ramah lingkungan yang dirancang untuk mendukung gaya hidup berkelanjutan dengan menghubungkan penyewa dan pemilik barang secara aman. Aplikasi ini mengintegrasikan sistem autentikasi JWT dengan logika bisnis transaksional yang kuat untuk memeriksa ketersediaan stok secara otomatis dan mencatat riwayat peminjaman.

## Stack Teknis
- **Frontend Framework**: VueJS (Vue 3 dengan Composition API & Vue Router)
- **Styling**: Vanilla CSS (Sistem Desain Premium bertema Dark-Eco & Glassmorphism)
- **Backend API**: Node.js & Express.js (RESTful API dengan middleware otorisasi JWT)
- **Database**: MySQL (koneksi pool asinkronus menggunakan `mysql2/promise`)
- **Keamanan**: Enkripsi kata sandi menggunakan `bcrypt` dan otorisasi rute menggunakan JSON Web Tokens (JWT)
- **AI Recommendation / Agent**: Antigravity AI Agent (Google Gemini Team) untuk pembuatan kode terstandar, integrasi antarmuka pengguna, dan perancangan penanganan error terpadu.

## Flow Aplikasi (Garis Besar)

```mermaid
graph TD
    A[Pengguna Mendaftar / Register] -->|Pilih Peran: Penyewa / Pemilik| B[Halaman Masuk / Login]
    B -->|Verifikasi Kredensial & Terbitkan JWT| C{Otorisasi Peran Akun}
    
    C -->|Peran: Penyewa| D[Dashboard Penyewa]
    D -->|1. Lihat Katalog Barang| E[Katalog Peminjaman]
    D -->|2. Form Pinjam Barang| F[Pengecekan Stok & Kalkulasi Total Harga]
    F -->|Stok Cukup| G[Simpan Transaksi & Kurangi Stok]
    F -->|Stok Tidak Cukup| H[Notifikasi Error Terpadu]
    D -->|3. Lihat Riwayat Peminjaman| I[Daftar Riwayat Transaksi]
    
    C -->|Peran: Pemilik| J[Dashboard Pemilik]
    J -->|1. Lihat Inventaris Barang| K[Inventaris Pemilik]
    J -->|2. Tambah Barang Baru| L[Form Tambah Barang]
    L -->|Simpan & Update Katalog| K
```

1. **Registrasi & Login**: Pengguna membuat akun baru dan menentukan peran mereka sebagai `penyewa` (renter) atau `pemilik` (owner). Setelah berhasil login, token JWT disimpan di penyimpanan lokal browser (`localStorage`) untuk mengotorisasi request ke API rute terlindungi.
2. **Perjalanan Penyewa (Renter Flow)**:
   - Penyewa menjelajahi katalog barang berkelanjutan yang tersedia secara real-time.
   - Saat menyewa barang, input jumlah barang akan divalidasi langsung terhadap sisa stok barang di database.
   - Durasi sewa (hari) dan jumlah unit dikalikan harga harian untuk menampilkan estimasi total biaya secara dinamis.
   - Peminjaman yang berhasil akan memotong stok barang secara otomatis dan mencatat transaksi tersebut ke dalam modul riwayat transaksi.
3. **Perjalanan Pemilik (Owner Flow)**:
   - Pemilik memantau seluruh inventaris barang ramah lingkungan yang dimilikinya.
   - Pemilik memiliki akses khusus untuk menambahkan barang baru ke katalog umum beserta stok awal dan tarif sewanya.
4. **Unified Error Handling (Penanganan Error Terpadu)**: Semua rute backend dan pengolah request frontend dihubungkan dengan handler kesalahan seragam. Apabila terjadi kegagalan (misalnya, stok habis, otorisasi ditolak, atau gangguan server), notifikasi toast berbahasa Indonesia yang informatif akan muncul secara instan untuk memudahkan pengguna memahami masalah.

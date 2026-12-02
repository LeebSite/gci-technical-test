# GarudaPost

Aplikasi manajemen postingan untuk technical test posisi Programmer di PT Garuda Cyber Indonesia. Pengerjaan saat ini sudah mencakup Fase 1 (autentikasi) dan Fase 2 (CRUD postingan, policy, serta pagination server-side).

## Teknologi

- Laravel 12
- MySQL
- Laravel Sanctum (Personal Access Token / Bearer)

## Yang Sudah Dibuat

- Autentikasi API: registrasi, login, logout, dan cek profil user (`/api/me`).
- Manajemen postingan: lihat daftar postingan, lihat detail, buat postingan, edit, dan hapus postingan.
- Pembatasan akses di backend menggunakan `PostPolicy` sehingga user hanya bisa mengubah atau menghapus postingan miliknya sendiri.
- Pagination server-side pada daftar postingan dengan pilihan `per_page` 5 atau 10.

## Cara Menjalankan Backend

Masuk ke folder `laravel`, lalu jalankan langkah berikut:

```bash
cd laravel
composer install
copy .env.example .env
php artisan key:generate
```

Pastikan MySQL sudah jalan, lalu buat database-nya:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test;"
```

Sesuaikan konfigurasi database di file `.env` (default memakai MySQL dengan database `gci_technical_test`), lalu jalankan migration, seeder (opsional), dan server lokal:

```bash
php artisan migrate
php artisan db:seed --class=PostSeeder
php artisan serve
```

## Daftar Endpoint

Semua endpoint di bawah ini memakai `Accept: application/json`. Endpoint postingan, logout, dan `/me` wajib memakai header `Authorization: Bearer <token>`.

- `POST /api/register` — Daftar user baru
- `POST /api/login` — Login untuk mendapatkan Bearer token
- `POST /api/logout` — Logout (wajib Bearer token)
- `GET /api/me` — Ambil profil user yang sedang login (wajib Bearer token)
- `GET /api/posts` — Ambil daftar postingan dengan pagination server-side (`page`, `per_page` 5 atau 10, wajib Bearer token)
- `GET /api/posts/{id}` — Ambil detail satu postingan (wajib Bearer token)
- `POST /api/posts` — Buat postingan baru (wajib Bearer token)
- `PUT /api/posts/{id}` — Edit postingan milik sendiri (wajib Bearer token)
- `DELETE /api/posts/{id}` — Hapus postingan milik sendiri (wajib Bearer token)

## Menjalankan Test

Buat dulu database testing-nya, lalu jalankan test. Pengujian berjalan di database terisolasi (`gci_technical_test_testing` di `phpunit.xml`):

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test_testing;"
cd laravel
php artisan test
```

## Keputusan Teknis

- **Laravel Sanctum (Bearer Token)**: Dipilih karena ringan, resmi dari Laravel, dan cocok untuk API yang terpisah dari frontend tanpa ketergantungan cookie domain atau CSRF, sekaligus tetap bisa mencabut token per sesi di database.
- **Logout hanya mencabut token aktif**: Memanggil `currentAccessToken()->delete()` agar sesi login di perangkat lain milik user yang sama tetap berjalan.
- **Pagination server-side**: Query hanya mengambil data sesuai halaman dan ukuran halaman (`5` atau `10`) di database supaya beban memori dan ukuran respons tetap ringan saat data bertambah.
- **Authorization di backend**: Pemeriksaan kepemilikan dijalankan melalui `PostPolicy` di server karena permintaan HTTP dari client bisa dimanipulasi, sehingga menyembunyikan tombol di frontend saja tidak cukup.

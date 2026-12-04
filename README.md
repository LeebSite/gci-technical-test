# GarudaPost

Aplikasi manajemen postingan untuk technical test Programmer di PT Garuda Cyber Indonesia. Backend menyediakan REST API dan frontend menyediakan antarmuka untuk membaca serta mengelola postingan.

## Teknologi

- Laravel 12, Laravel Sanctum, dan PHP 8.2+
- MySQL 8.0
- Next.js 16 App Router, React, dan TypeScript
- Tailwind CSS 4, DaisyUI 5, dan Heroicons 2
- Manrope dan Sora melalui `next/font/google`

## Fitur

- Registrasi, login, logout, dan profil user melalui API.
- Membaca semua postingan, melihat detail, membuat, mengubah, dan menghapus postingan.
- User yang login dapat membaca post; hanya pemilik yang dapat mengubah atau menghapusnya.
- Pagination server-side dengan ukuran halaman 5 atau 10 post.
- Halaman Next.js untuk login, registrasi, daftar post, detail, dan pengelolaan post milik sendiri.
- Token disimpan di `sessionStorage`; frontend menangani respons 401, 403, 404, dan 422.
- Pengujian backend untuk alur autentikasi dan post tersedia melalui Laravel test suite.

## Struktur project

- `laravel/` — Backend REST API, migration, dan pengujian.
- `nextjs/` — Frontend Next.js.

## Menjalankan MySQL

Pastikan MySQL 8.0 sudah berjalan. Buat database utama dari root repository:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test;"
```

Konfigurasi `.env.example` memakai host `127.0.0.1`, port `3306`, user `root`, dan password kosong. Sesuaikan `.env` jika konfigurasi MySQL lokal berbeda.

## Menjalankan Laravel

Dari root repository, siapkan backend:

```bash
cd laravel
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
```

Jika migration sudah dijalankan sebelumnya dan data demo belum ada, jalankan:

```bash
php artisan db:seed
```

Login demo: `ghalib@garudapost.com` / `password123` atau `author@garudapost.com` / `password123`. Seeder menambahkan 9 postingan.

Jalankan server Laravel:

```bash
php artisan serve
```

## Menjalankan Next.js

Buka terminal baru dari root repository:

```bash
cd nextjs
npm install
copy .env.example .env.local
npm run dev
```

Frontend berjalan di `http://localhost:3000`. Nilai `NEXT_PUBLIC_API_BASE_URL` pada `.env.local` harus menunjuk ke backend, default-nya `http://127.0.0.1:8000/api`.

## Cara Menjalankan dengan Docker

Pastikan Docker Desktop atau Docker Engine dengan Docker Compose sudah berjalan. Dari root repository, jalankan:

```bash
docker compose up --build
```

Compose menjalankan MySQL 8.0, Laravel API, dan Next.js. API menunggu database siap, lalu menyiapkan `.env`, membuat APP_KEY jika belum ada, dan menjalankan migration.

Buat akun demo dan postingan setelah container berjalan:

```bash
docker compose exec api php artisan db:seed --force
```

Login demo: `ghalib@garudapost.com` / `password123` atau `author@garudapost.com` / `password123`; tersedia 9 postingan. Buka `http://localhost:3000` untuk aplikasi dan `http://localhost:8000` untuk API. Database Compose memakai user `root`, password `root`, dan port host `3307` (port container `3306`); jangan gunakan konfigurasi ini untuk production.

Untuk menghentikan layanan, tekan `Ctrl+C`, lalu jalankan:

```bash
docker compose down
```

Perintah tersebut mempertahankan data MySQL di named volume.

## Endpoint API

Semua endpoint menerima `Accept: application/json`.

- `POST /api/register` — Registrasi; tidak membutuhkan token.
- `POST /api/login` — Login; tidak membutuhkan token.
- `POST /api/logout` — Logout; membutuhkan Bearer Token.
- `GET /api/me` — Profil user; membutuhkan Bearer Token.
- `GET /api/posts` — Daftar post; membutuhkan Bearer Token.
- `GET /api/posts/{id}` — Detail post; membutuhkan Bearer Token.
- `POST /api/posts` — Membuat post; membutuhkan Bearer Token.
- `PUT /api/posts/{id}` — Mengubah post; membutuhkan Bearer Token.
- `DELETE /api/posts/{id}` — Menghapus post; membutuhkan Bearer Token.

## Authorization

Untuk endpoint yang membutuhkan token, kirim header `Authorization: Bearer <token>`. Endpoint register dan login tidak membutuhkan header tersebut.

## Database dan migration

Migration Laravel membuat tabel user, token Sanctum, post, dan tabel bawaan aplikasi. Tabel post memiliki foreign key ke user; post terkait akan terhapus saat user dihapus. Jalankan `php artisan migrate:status` dari folder `laravel` untuk melihat status migration.

## Pengujian

Konfigurasi test saat ini menggunakan MySQL di `127.0.0.1:3306`, user `root` tanpa password, dan database `gci_technical_test_testing`. Buat database testing sebelum menjalankan Laravel test:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test_testing;"
cd laravel
php artisan test
```

Jalankan pemeriksaan frontend dari root repository:

```bash
cd nextjs
npm run lint
npm run build
```

## Keputusan teknis

- **Laravel Sanctum:** Personal Access Token sesuai untuk autentikasi REST API antara frontend dan backend.
- **Pagination server-side:** Laravel meminta data sesuai halaman dari database, bukan mengambil semua post sekaligus.
- **Laravel Policy:** Backend memeriksa hak akses karena pemeriksaan frontend dapat dilewati; hanya pemilik yang boleh mengubah atau menghapus post.
- **Logout:** Hanya token aktif yang dicabut agar sesi user di perangkat lain tetap berlaku.

# GarudaPost

Aplikasi manajemen postingan untuk technical test posisi Programmer di PT Garuda Cyber Indonesia. Saat ini pengerjaan masih di Fase 1 yang fokus pada fondasi backend dan autentikasi.

## Teknologi (Fase 1)

- Laravel 12
- MySQL
- Laravel Sanctum (Personal Access Token / Bearer)

## Yang Sudah Dibuat

- Registrasi akun (`POST /api/register`)
- Login dan pembuatan token akses (`POST /api/login`)
- Logout dengan mencabut token yang sedang dipakai (`POST /api/logout`)
- Cek profil user yang sedang login (`GET /api/me`)

## Cara Menjalankan Backend

Masuk ke folder `laravel`, lalu jalankan langkah berikut:

```bash
cd laravel
composer install
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database di file `.env` (default memakai MySQL dengan database `gci_technical_test`), lalu jalankan migration dan server lokal:

```bash
php artisan migrate
php artisan serve
```

## Endpoint Auth

- `POST /api/register` — Daftar user baru
- `POST /api/login` — Login untuk mendapatkan Bearer token
- `POST /api/logout` — Logout (wajib header `Authorization: Bearer <token>`)
- `GET /api/me` — Ambil data user yang sedang login (wajib header `Authorization: Bearer <token>`)

## Menjalankan Test

Pengujian berjalan di database terisolasi (`gci_technical_test_testing` di `phpunit.xml`):

```bash
cd laravel
php artisan test --filter=AuthTest
```

# GarudaPost

Aplikasi manajemen postingan untuk technical test posisi Programmer di PT Garuda Cyber Indonesia. Backend memakai Laravel REST API dan frontend memakai Next.js App Router.

## Teknologi

- Laravel 12 dan Laravel Sanctum (Personal Access Token / Bearer)
- MySQL
- Next.js App Router, React, TypeScript
- Tailwind CSS, DaisyUI, dan Heroicons
- Font Manrope (teks utama) dan Sora (heading) via `next/font/google`

## Fitur yang Sudah Dibuat

- Registrasi, login, logout, dan cek profil user (`/api/me`).
- Manajemen postingan: daftar post semua user, detail post, buat post baru, edit, dan hapus post.
- Pembatasan akses di backend menggunakan `PostPolicy` sehingga user hanya bisa mengubah atau menghapus post miliknya sendiri.
- Pagination server-side dari Laravel dengan pilihan 5 atau 10 post per halaman.
- Frontend Next.js dengan AuthContext, penyimpanan token di `sessionStorage`, proteksi halaman dashboard, serta penanganan error 401, 403, 404, dan 422.
- Tampilan editorial blog memakai tema DaisyUI kustom dengan warna putih, navy (`#0F2A44`), dan aksen merah Garuda Cyber (`#E31E24`), latar `#F8FAFC`, logo GarudaPost, serta tata letak featured post di atas grid dua kolom.
- Peningkatan UX frontend: sapaan sesuai jam lokal di halaman `/posts`, pesan error login dan validasi berbahasa Indonesia dengan animasi shake ringan, ikon Heroicons, animasi fade-in pada kartu dan modal hapus, serta notifikasi toast setelah membuat, mengubah, atau menghapus post.
- Halaman login dan register menggunakan `AuthShell` dengan panel brand navy bergradasi dan efek glow lembut di layar lebar, serta kartu form kontras beraksen merah dengan tombol tampilkan/sembunyikan password.
- Beranda `/posts` difokuskan untuk membaca semua post (hanya tombol Detail), sedangkan pengelolaan Edit dan Delete dipisahkan ke halaman `/my-posts` yang menyaring post milik user yang sedang login.

## Cara Menjalankan Backend

Masuk ke folder `laravel`, lalu siapkan dependensi dan konfigurasi:

```bash
cd laravel
composer install
copy .env.example .env
php artisan key:generate
```

Pastikan MySQL sudah jalan, lalu buat database utama dan jalankan migration:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test;"
php artisan migrate
php artisan db:seed --class=PostSeeder
php artisan serve
```

## Cara Menjalankan Frontend

Masuk ke folder `nextjs`, lalu pasang dependensi dan jalankan development server:

```bash
cd nextjs
npm install
copy .env.example .env.local
npm run dev
```

Buka `http://localhost:3000` di browser. Pastikan backend Laravel berjalan di `http://127.0.0.1:8000` sesuai nilai `NEXT_PUBLIC_API_BASE_URL` di `.env.local`.

## Daftar Endpoint API

Semua endpoint di bawah ini memakai `Accept: application/json`. Endpoint selain `/register` dan `/login` wajib memakai header `Authorization: Bearer <token>`.

- `POST /api/register` - Daftar user baru
- `POST /api/login` - Login untuk mendapatkan Bearer token
- `POST /api/logout` - Logout dengan mencabut token aktif (wajib Bearer token)
- `GET /api/me` - Ambil profil user yang sedang login (wajib Bearer token)
- `GET /api/posts` - Ambil daftar postingan dengan pagination server-side (`page`, `per_page` 5 atau 10, wajib Bearer token)
- `GET /api/posts/{id}` - Ambil detail satu postingan (wajib Bearer token)
- `POST /api/posts` - Buat postingan baru (wajib Bearer token)
- `PUT /api/posts/{id}` - Edit postingan milik sendiri (wajib Bearer token)
- `DELETE /api/posts/{id}` - Hapus postingan milik sendiri (wajib Bearer token)

## Menjalankan Test

Untuk backend Laravel, buat database testing terisolasi lebih dulu lalu jalankan test:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gci_technical_test_testing;"
php artisan test
```

Untuk pemeriksaan frontend Next.js:

```bash
cd nextjs
npm run lint
npm run build
```

## Keputusan Teknis

- **Laravel Sanctum (Bearer Token)**: Dipilih karena ringan, resmi dari Laravel, dan cocok untuk API yang terpisah dari frontend Next.js tanpa ketergantungan cookie domain atau CSRF, sekaligus tetap bisa mencabut token per sesi di database.
- **Logout hanya mencabut token aktif**: Memanggil `currentAccessToken()->delete()` agar sesi login di perangkat lain milik user yang sama tetap berjalan.
- **Token disimpan di `sessionStorage`**: Dipilih agar sesi terisolasi per tab browser dan tidak tersimpan permanen lintas sesi seperti `localStorage`.
- **Pagination server-side**: Query hanya mengambil data sesuai halaman dan ukuran halaman (`5` atau `10`) di database supaya beban memori dan ukuran respons tetap ringan saat data bertambah.
- **Authorization di backend**: Pemeriksaan kepemilikan dijalankan melalui `PostPolicy` di server karena permintaan HTTP dari client bisa dimanipulasi; tampilan frontend hanya menyesuaikan tombol berdasarkan `is_owner`.


class PostSeeder extends Seeder
{
    // Real Indonesian posts, not Faker Latin, so the seeded list
    // reads like a real blog and can be used to test pagination
    // and ownership (5 posts by the first user, 4 by the second).
    public function run(): void
    {
        $primaryUser = User::firstOrCreate(
            ['email' => 'ghalib@garudapost.com'],
            [
                'name' => 'Muhammad Ghalib Pradipa',
                'password' => 'password123',
        );

        $secondaryUser = User::firstOrCreate(
            ['email' => 'author@garudapost.com'],
            [
                'name' => 'Author Garuda',
                'password' => 'password123',
            ]
        );

        $primaryPosts = [
            [
                'title' => 'Kenapa Saya Memilih Sanctum untuk Autentikasi',
                'content' => 'Sanctum itu ringan dan resmi dari Laravel. Tokennya disimpan di database, jadi bisa dicabut per sesi saat logout. Untuk API yang terpisah dari frontend seperti GarudaPost, Sanctum jauh lebih simpel daripada harus mengatur cookie dan CSRF.',
            ],
            [
                'title' => 'Pagination Server-Side, Bukan di Frontend',
                'content' => 'Kalau data sudah ribuan, memotong array di frontend itu boros memori. Di GarudaPost, pagination dilakukan di database dengan paginate(). Frontend hanya menampilkan halaman yang diminta, 5 atau 10 post per halaman.',
            ],
            [
                'title' => 'Authorization Harus Dicek di Backend',
                'content' => 'Menyembunyikan tombol Edit di frontend saja tidak cukup, karena request HTTP bisa dimanipulasi. Di GarudaPost, kepemilikan post dicek di backend lewat PostPolicy, jadi user lain tetap dapat 403 walaupun dia mencoba langsung lewat API.',
            ],
            [
                'title' => 'Next.js App Router',
                'content' => 'Next.js App Router memakai sistem routing berbasis folder. Setiap folder di dalam app menjadi satu halaman, dan file page.tsx di dalamnya menjadi tampilannya. Awalnya membingungkan, tapi setelah terbiasa, struktur ini jauh lebih rapi daripada Pages Router.',
            ],
            [
                'title' => 'Cara Kerja Token Bearer',
                'content' => 'Setelah login, backend memberikan access token. Token itu disimpan di sessionStorage, lalu dikirim di setiap request lewat header Authorization: Bearer. Kalau token tidak ada atau sudah dicabut, backend akan membalas 401 dan frontend akan mengarahkan kembali ke halaman login.',
            ],
        ];

        $secondaryPosts = [
            [
                'title' => 'Tips Menulis Postingan yang Mudah Dibaca',
                'content' => 'Judul yang jelas, paragraf yang pendek, dan satu ide per paragraf. Pembaca tidak perlu menebak-nebak apa maksud tulisan kita. Di GarudaPost, konten postingan dibatasi 10.000 karakter supaya tetap ringkas dan tidak bertele-tele.',
            ],
            [
                'title' => 'Kenapa Status Code Itu Penting',
                'content' => 'Status code memberi tahu frontend apa yang terjadi tanpa harus membaca isi pesannya. 200 berarti berhasil, 201 berarti data baru berhasil dibuat, 401 berarti belum login, 403 berarti tidak punya izin, 404 berarti data tidak ditemukan, dan 422 berarti validasi gagal.',
            ],
            [
                'title' => 'Frontend dan Backend Harus Terpisah Jelas',
                'content' => 'Di GarudaPost, Laravel hanya menyediakan API, dan Next.js hanya menampilkan data dari API itu. Tidak ada logika bisnis yang diduplikasi di frontend. Kalau ada yang berubah di backend, frontend tinggal mengikuti kontrak API yang sudah disepakati.',
            ],
            [
                'title' => 'Apa Selanjutnya Setelah GarudaPost Selesai',
                'content' => 'Setelah frontend selesai, langkah berikutnya adalah integrasi menyeluruh, QA, dan Docker Compose sebagai bonus. Tujuannya supaya aplikasi ini bisa dijalankan oleh siapa saja yang baru clone repo, tanpa harus menebak-nebak cara menjalankannya.',
            ],
        ];

        foreach ($primaryPosts as $post) {
            Post::create([
                'user_id' => $primaryUser->id,
                'title' => $post['title'],
                'content' => $post['content'],
            ]);
        }

        foreach ($secondaryPosts as $post) {
            Post::create([
                'user_id' => $secondaryUser->id,
                'title' => $post['title'],
                'content' => $post['content'],
            ]);
        }
    }
}

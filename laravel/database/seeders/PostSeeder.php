<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;

class PostSeeder extends Seeder
{
    /**
     * Seed sample posts across multiple users for local pagination testing.
     */
    public function run(): void
    {
        $primaryUser = User::firstOrCreate(
            ['email' => 'ghalib@example.com'],
            [
                'name' => 'Muhammad Ghalib Pradipa',
                'password' => 'password123',
            ]
        );

        $secondaryUser = User::firstOrCreate(
            ['email' => 'author@example.com'],
            [
                'name' => 'Garuda Author',
                'password' => 'password123',
            ]
        );

        Post::factory()->count(8)->for($primaryUser)->create();
        Post::factory()->count(7)->for($secondaryUser)->create();
    }
}

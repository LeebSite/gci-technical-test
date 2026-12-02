<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_requests_to_posts_endpoints_return_401(): void
    {
        $post = Post::factory()->create();

        $this->getJson('/api/posts')->assertStatus(401);
        $this->getJson("/api/posts/{$post->id}")->assertStatus(401);
        $this->postJson('/api/posts', [
            'title' => 'Test Title',
            'content' => 'Test Content',
        ])->assertStatus(401);
        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Updated Title',
            'content' => 'Updated Content',
        ])->assertStatus(401);
        $this->deleteJson("/api/posts/{$post->id}")->assertStatus(401);
    }

    public function test_authenticated_user_can_list_posts_with_server_side_pagination(): void
    {
        $owner = User::factory()->create(['name' => 'Owner User']);
        $otherUser = User::factory()->create(['name' => 'Other User']);

        Post::factory()->count(7)->for($owner)->create();
        Post::factory()->count(5)->for($otherUser)->create();

        $token = $owner->createToken('web-client')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/posts');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'title',
                        'content',
                        'author' => ['id', 'name'],
                        'is_owner',
                        'created_at',
                        'updated_at',
                    ],
                ],
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'per_page', 'total', 'last_page'],
            ])
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.last_page', 2);

        $this->assertCount(10, $response->json('data'));
    }

    public function test_posts_pagination_supports_per_page_5_and_10(): void
    {
        $user = User::factory()->create();
        Post::factory()->count(12)->for($user)->create();

        $token = $user->createToken('web-client')->plainTextToken;

        $responseFive = $this->withToken($token)->getJson('/api/posts?page=2&per_page=5');
        $responseFive->assertStatus(200)
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.last_page', 3);
        $this->assertCount(5, $responseFive->json('data'));

        $responseTen = $this->withToken($token)->getJson('/api/posts?page=1&per_page=10');
        $responseTen->assertStatus(200)
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.last_page', 2);
        $this->assertCount(10, $responseTen->json('data'));
    }

    public function test_posts_pagination_rejects_invalid_per_page_and_page(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('web-client')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/posts?per_page=20')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['per_page']);

        $this->withToken($token)
            ->getJson('/api/posts?page=0')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['page']);
    }

    public function test_authenticated_user_can_view_any_post_detail_and_gets_404_when_missing(): void
    {
        $author = User::factory()->create(['name' => 'Author User']);
        $viewer = User::factory()->create(['name' => 'Viewer User']);
        $post = Post::factory()->for($author)->create([
            'title' => 'Readable Post',
            'content' => 'Post body content.',
        ]);

        $viewerToken = $viewer->createToken('web-client')->plainTextToken;

        $this->withToken($viewerToken)
            ->getJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.id', $post->id)
            ->assertJsonPath('data.title', 'Readable Post')
            ->assertJsonPath('data.author.id', $author->id)
            ->assertJsonPath('data.author.name', 'Author User')
            ->assertJsonPath('data.is_owner', false)
            ->assertJsonMissingPath('data.author.email');

        $this->withToken($viewerToken)
            ->getJson('/api/posts/999999')
            ->assertStatus(404);
    }

    public function test_authenticated_user_can_create_post_and_ownership_comes_from_token(): void
    {
        $user = User::factory()->create(['name' => 'Ghalib']);
        $otherUser = User::factory()->create();
        $token = $user->createToken('web-client')->plainTextToken;

        $response = $this->withToken($token)->postJson('/api/posts', [
            'user_id' => $otherUser->id,
            'title' => 'Mengenal Next.js App Router',
            'content' => 'Next.js menggunakan sistem routing berbasis file.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('message', 'Post created successfully')
            ->assertJsonPath('data.title', 'Mengenal Next.js App Router')
            ->assertJsonPath('data.author.id', $user->id)
            ->assertJsonPath('data.is_owner', true);

        $this->assertDatabaseHas('posts', [
            'id' => $response->json('data.id'),
            'user_id' => $user->id,
            'title' => 'Mengenal Next.js App Router',
        ]);
    }

    public function test_create_post_validates_required_fields(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('web-client')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/posts', [
                'content' => 'Only content provided.',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title']);

        $this->withToken($token)
            ->postJson('/api/posts', [
                'title' => 'Only title provided',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['content']);
    }

    public function test_owner_can_update_own_post_and_cannot_spoof_user_id(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $post = Post::factory()->for($owner)->create([
            'title' => 'Original Title',
            'content' => 'Original Content',
        ]);

        $token = $owner->createToken('web-client')->plainTextToken;

        $response = $this->withToken($token)->putJson("/api/posts/{$post->id}", [
            'user_id' => $otherUser->id,
            'title' => 'Updated Title',
            'content' => 'Updated Content',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Post updated successfully')
            ->assertJsonPath('data.title', 'Updated Title')
            ->assertJsonPath('data.content', 'Updated Content')
            ->assertJsonPath('data.author.id', $owner->id)
            ->assertJsonPath('data.is_owner', true);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'user_id' => $owner->id,
            'title' => 'Updated Title',
        ]);
    }

    public function test_user_cannot_update_another_users_post(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->for($owner)->create([
            'title' => 'Owner Post',
        ]);

        $intruderToken = $intruder->createToken('web-client')->plainTextToken;

        $this->withToken($intruderToken)
            ->putJson("/api/posts/{$post->id}", [
                'title' => 'Hacked Title',
                'content' => 'Hacked Content',
            ])
            ->assertStatus(403);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Owner Post',
        ]);
    }

    public function test_owner_can_delete_own_post_and_missing_post_returns_404(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->for($owner)->create();
        $token = $owner->createToken('web-client')->plainTextToken;

        $this->withToken($token)
            ->deleteJson("/api/posts/{$post->id}")
            ->assertStatus(200)
            ->assertExactJson([
                'message' => 'Post deleted successfully',
            ]);

        $this->assertDatabaseMissing('posts', [
            'id' => $post->id,
        ]);

        $this->withToken($token)
            ->deleteJson('/api/posts/999999')
            ->assertStatus(404);
    }

    public function test_user_cannot_delete_another_users_post(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $post = Post::factory()->for($owner)->create();

        $intruderToken = $intruder->createToken('web-client')->plainTextToken;

        $this->withToken($intruderToken)
            ->deleteJson("/api/posts/{$post->id}")
            ->assertStatus(403);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
        ]);
    }
}

<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_successfully(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Muhammad Ghalib Pradipa',
            'email' => 'ghalib@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'message',
                'data' => [
                    'user' => ['id', 'name', 'email'],
                ],
            ])
            ->assertJsonPath('message', 'Registration successful')
            ->assertJsonPath('data.user.name', 'Muhammad Ghalib Pradipa')
            ->assertJsonPath('data.user.email', 'ghalib@example.com')
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonMissingPath('data.access_token');

        $this->assertDatabaseHas('users', [
            'email' => 'ghalib@example.com',
        ]);
    }

    public function test_register_fails_with_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'ghalib@example.com',
        ]);

        $response = $this->postJson('/api/register', [
            'name' => 'Another User',
            'email' => 'ghalib@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_registered_password_is_stored_as_hash_and_not_returned(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Muhammad Ghalib Pradipa',
            'email' => 'ghalib@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonMissing(['password' => 'password123'])
            ->assertJsonMissingPath('data.user.password');

        $user = User::where('email', 'ghalib@example.com')->firstOrFail();

        $this->assertNotSame('password123', $user->password);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    public function test_user_can_login_and_receive_access_token(): void
    {
        $user = User::factory()->create([
            'name' => 'Muhammad Ghalib Pradipa',
            'email' => 'ghalib@example.com',
            'password' => Hash::make('password123'),
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'ghalib@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'message',
                'data' => [
                    'user' => ['id', 'name', 'email'],
                    'access_token',
                    'token_type',
                ],
            ])
            ->assertJsonPath('message', 'Login successful')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.token_type', 'Bearer');

        $this->assertNotEmpty($response->json('data.access_token'));
    }

    public function test_login_fails_with_invalid_password(): void
    {
        User::factory()->create([
            'email' => 'ghalib@example.com',
            'password' => Hash::make('password123'),
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'ghalib@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(401)
            ->assertExactJson([
                'message' => 'Invalid credentials.',
            ]);
    }

    public function test_me_requires_authentication(): void
    {
        $response = $this->getJson('/api/me');

        $response->assertStatus(401);
    }

    public function test_me_returns_authenticated_user_with_valid_token(): void
    {
        $user = User::factory()->create([
            'name' => 'Muhammad Ghalib Pradipa',
            'email' => 'ghalib@example.com',
        ]);

        $token = $user->createToken('web-client')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/me');

        $response->assertStatus(200)
            ->assertExactJson([
                'data' => [
                    'id' => $user->id,
                    'name' => 'Muhammad Ghalib Pradipa',
                    'email' => 'ghalib@example.com',
                ],
            ]);
    }

    public function test_user_can_logout_and_revoked_token_cannot_be_reused(): void
    {
        $user = User::factory()->create();
        $activeToken = $user->createToken('web-client')->plainTextToken;
        $otherToken = $user->createToken('mobile-client')->plainTextToken;

        $logoutResponse = $this->withToken($activeToken)->postJson('/api/logout');

        $logoutResponse->assertStatus(200)
            ->assertExactJson([
                'message' => 'Logout successful',
            ]);

        // Clear cached guard state so the next request validates the token against the database.
        $this->app['auth']->forgetGuards();

        $this->withToken($activeToken)
            ->getJson('/api/me')
            ->assertStatus(401);

        $this->app['auth']->forgetGuards();

        $this->withToken($otherToken)
            ->getJson('/api/me')
            ->assertStatus(200);
    }

    public function test_logout_requires_authentication(): void
    {
        $response = $this->postJson('/api/logout');

        $response->assertStatus(401);
    }
}

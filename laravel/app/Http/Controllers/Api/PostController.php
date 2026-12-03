<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IndexPostRequest;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    /**
     * Display a server-side paginated list of posts ordered from newest to oldest.
     */
    public function index(IndexPostRequest $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Post::class);
        
        $posts = Post::with('user')
            ->latest()
            ->paginate($request->perPage());

        return PostResource::collection($posts);
    }

    /**
     * Display the specified post with author details and ownership flag.
     */
    public function show(Post $post): PostResource
    {
        Gate::authorize('view', $post);

        return new PostResource($post->load('user'));
    }

    /**
     * Store a newly created post owned by the authenticated user.
     */
    public function store(StorePostRequest $request): JsonResponse
    {
        // Always derive ownership from the authenticated user, never from request input.
        $post = $request->user()->posts()->create($request->validated());
        $post->load('user');

        return response()->json([
            'message' => 'Post created successfully',
            'data' => new PostResource($post),
        ], 201);
    }

    /**
     * Update the specified post after verifying ownership via PostPolicy.
     */
    public function update(UpdatePostRequest $request, Post $post): JsonResponse
    {
        Gate::authorize('update', $post);

        $post->update($request->validated());
        $post->load('user');

        return response()->json([
            'message' => 'Post updated successfully',
            'data' => new PostResource($post),
        ], 200);
    }

    /**
     * Delete the specified post after verifying ownership via PostPolicy.
     */
    public function destroy(Post $post): JsonResponse
    {
        Gate::authorize('delete', $post);

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully',
        ], 200);
    }
}

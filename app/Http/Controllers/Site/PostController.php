<?php

namespace App\Http\Controllers\Site;

use App\Models\Post;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class PostController extends SiteController
{
    public function show(Request $request): Response
    {
        $post = Post::query()->published()->with('image')->where('slug', $request->route('id'))->first();

        if ($post === null) {
            return $this->notFound($request, '/blog');
        }

        return Inertia::render('post', [
            'id' => $post->slug,
            'collections' => SiteContent::collections(['posts']),
            'seo' => SiteContent::seo($post, [
                'title' => (string) $post->tr('title'),
                'description' => (string) $post->tr('excerpt'),
                'image' => $post->image?->url(),
            ]),
        ])->toResponse($request);
    }
}

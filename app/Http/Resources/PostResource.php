<?php

namespace App\Http\Resources;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A blog article of the public site.
 *
 * @mixin Post
 */
class PostResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->slug,
            'title' => $this->tr('title'),
            'excerpt' => $this->tr('excerpt'),
            'body' => $this->tr('body', default: []),
            'img' => $this->image?->url(),
            'date' => ($this->published_at ?? $this->created_at)?->format('Y-m-d'),
            'cat' => $this->category?->slug,
            'category' => $this->category?->tr('name'),
            'color' => $this->category?->color,
        ];
    }
}

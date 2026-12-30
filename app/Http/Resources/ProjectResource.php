<?php

namespace App\Http\Resources;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A project card of the public site.
 *
 * @mixin Project
 */
class ProjectResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->slug,
            'title' => $this->tr('title'),
            'tag' => $this->tr('tag'),
            'text' => $this->tr('summary'),
            'img' => $this->image?->url(),
            'cats' => $this->services->pluck('slug')->all(),
'gallery' => $this->gallery->map(fn ($media) => [
                'url' => $media->url(),
                'alt' => $this->tr('title'),
            ])->values()->all(),
        ];
    }
}

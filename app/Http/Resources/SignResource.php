<?php

namespace App\Http\Resources;

use App\Models\Sign;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A safety sign of the public catalogue.
 *
 * @mixin Sign
 */
class SignResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'code' => $this->code,
            'name' => $this->tr('name'),
            'use' => $this->tr('usage'),
            'type' => $this->type?->slug,
            'sym' => $this->symbol,
            'image' => $this->image?->url(),
            'gallery' => $this->gallery->map(fn (\App\Models\Media $m) => $m->url())->values()->all(),
            'sizes' => $this->sizes ?? [],
            'mats' => $this->materials->pluck('slug')->all(),
            'sec' => $this->sectors->pluck('slug')->all(),
        ];
    }
}

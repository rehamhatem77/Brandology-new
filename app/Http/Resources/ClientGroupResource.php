<?php

namespace App\Http\Resources;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A client sector with its clients.
 *
 * @mixin Category
 */
class ClientGroupResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->slug,
            'label' => $this->tr('name'),
            'clients' => $this->clients->map(fn ($client) => ['name' => $client->tr('name'), 'logo' => $client->logo?->url(), 'website' => $client->website])->all(),
        ];
    }
}

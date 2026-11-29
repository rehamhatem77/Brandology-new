<?php

namespace App\Http\Resources;

use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A service as the public site shows it.
 *
 * @mixin Service
 */
class ServiceResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->slug,
            'title' => $this->tr('title'),
            'summary' => $this->tr('summary'),
            'intro' => $this->tr('intro'),
            'features' => $this->tr('features', default: []),
            'deliverables' => $this->tr('deliverables', default: []),
            'faq' => $this->faqs->map(fn ($faq) => ['q' => $faq->tr('question'), 'a' => $faq->tr('answer')])->all(),
            'image' => $this->image?->url(),
            'icon' => $this->icon,
            'color' => $this->color,
            'cardStyle' => $this->card_style,
            'category' => $this->category?->tr('name'),
        ];
    }
}

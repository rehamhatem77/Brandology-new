<?php

namespace App\Http\Controllers\Site;

use App\Http\Requests\Site\StoreQuoteRequest;
use App\Models\Category;
use App\Models\Quote;
use App\Models\Service;
use App\Models\Sign;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class QuoteController extends SiteController
{
    public function store(StoreQuoteRequest $request): RedirectResponse
    {
        $data = $request->safe()->except(['items', 'website']);

        $quote = DB::transaction(function () use ($request, $data) {
            $quote = Quote::query()->create([
                ...$data,
                'reference' => Quote::newReference(),
                'locale' => app()->getLocale(),
                'ip_address' => $request->ip(),
            ]);

            // Labels come from the catalogue, never from the browser.
            foreach ($request->validated('items') ?? [] as $item) {
                if ($item['kind'] === 'service') {
                    $service = Service::query()->where('is_active', true)->where('slug', $item['id'])->first();

                    if ($service) {
                        $quote->items()->create(['kind' => 'service', 'service_id' => $service->id, 'label' => $service->tr('title')]);
                    }

                    continue;
                }

                $sign = Sign::query()->where('is_active', true)->where('code', $item['id'])->first();

                if ($sign === null) {
                    continue;
                }

                $material = Category::query()->ofType('sign_material')->where('slug', mb_strtolower((string) ($item['material'] ?? '')))->first();

                $quote->items()->create([
                    'kind' => 'sign',
                    'sign_id' => $sign->id,
                    'material_id' => $material?->id,
                    'label' => $sign->code.' '.$sign->tr('name'),
                    'size' => in_array($item['size'] ?? null, $sign->sizes ?? [], true) ? $item['size'] : null,
                    'quantity' => (int) ($item['qty'] ?? 1),
                ]);
            }

            return $quote;
        });

        Inertia::flash('quoteReference', $quote->reference);

        return back();
    }
}

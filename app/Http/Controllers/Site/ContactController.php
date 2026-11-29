<?php

namespace App\Http\Controllers\Site;

use App\Http\Requests\Site\StoreContactMessageRequest;
use App\Models\ContactMessage;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ContactController extends SiteController
{
    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        $data = $request->safe()->except(['topic', 'website']);
        $topic = (string) $request->validated('topic');
        $service = Service::query()->where('slug', $topic)->first();

        ContactMessage::query()->create([
            ...$data,
            'service_id' => $service?->id,
            'subject' => $service ? $service->tr('title') : ($topic ? __('contact.topics.'.$topic) : null),
            'locale' => app()->getLocale(),
            'ip_address' => $request->ip(),
        ]);

        Inertia::flash('contactSent', true);

        return back();
    }
}

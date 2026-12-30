<?php

namespace App\Http\Controllers\Site;

use App\Models\Service;
use App\Support\SectionTypes;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ServiceController extends SiteController
{
    public function show(Request $request): Response
    {
        $service = Service::query()->with('image')->where('is_active', true)
            ->where('slug', $request->route('id'))->first();

        if ($service === null) {
            return $this->notFound($request, '/services');
        }

        // The "how we work" steps are edited once, on the Services page.
        $process = $this->published('services')?->sections()->where('type', 'process')->where('is_active', true)->first();

        return Inertia::render('service-detail', [
            'id' => $service->slug,
            'process' => $process
                ? SiteContent::sectionContent($process, SectionTypes::find('process')['content'] ?? [])
                : null,
            'collections' => [
                'projects' => SiteContent::projects(),
            ],
            'seo' => SiteContent::seo($service, [
                'title' => (string) $service->tr('title'),
                'description' => (string) $service->tr('intro'),
                'image' => $service->image?->url(),
            ]),
        ])->toResponse($request);
    }
}

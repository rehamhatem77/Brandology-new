<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

abstract class SiteController extends Controller
{
    /**
     * The public "not found" screen, with the right status code.
     */
    protected function notFound(Request $request, string $back = '/'): Response
    {
        return Inertia::render('not-found', [
            'back' => $back,
            'seo' => [...SiteContent::seo(null, ['title' => __('common.notFound')]), 'noIndex' => true],
        ])->toResponse($request)->setStatusCode(404);
    }

    /** A page that visitors may see. */
    protected function published(string $slug, bool $system = true): ?Page
    {
        return Page::query()->where('slug', $slug)->where('is_system', $system)->where('status', 'published')->first();
    }
}

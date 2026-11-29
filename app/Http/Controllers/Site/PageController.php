<?php

namespace App\Http\Controllers\Site;

use App\Support\SiteContent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/** Pages built from sections: the fixed ones (home, about…) and those added in the dashboard (/p/…). */
class PageController extends SiteController
{
    public function show(Request $request): Response
    {
        return $this->render($request, (string) $request->route('slug'), system: true);
    }

    public function custom(Request $request): Response
    {
        return $this->render($request, (string) $request->route('slug'), system: false);
    }

    public function missing(Request $request): Response
    {
        return $this->notFound($request);
    }

    private function render(Request $request, string $slug, bool $system): Response
    {
        $page = $this->published($slug, $system);

        if ($page === null) {
            return $this->notFound($request);
        }

        $content = SiteContent::page($page);

        return Inertia::render('page', [
            ...$content,
            'seo' => SiteContent::seo($page, ['title' => (string) $page->tr('title')]),
        ])->toResponse($request);
    }
}

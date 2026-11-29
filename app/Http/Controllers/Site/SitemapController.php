<?php

namespace App\Http\Controllers\Site;

use App\Models\Language;
use App\Models\Page;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\Sign;
use Illuminate\Http\Response;

class SitemapController extends SiteController
{
    public function __invoke(): Response
    {
        $hidden = fn ($query) => $query->whereDoesntHave('seo', fn ($seo) => $seo->where('no_index', true));

        $paths = collect()
            ->merge($hidden(Page::query()->where('status', 'published')->orderBy('sort_order'))->get()->map->path())
            ->merge($hidden(Service::query()->where('is_active', true))->pluck('slug')->map(fn ($s) => "/services/{$s}"))
            ->merge($hidden(Project::query()->published())->pluck('slug')->map(fn ($s) => "/projects/{$s}"))
            ->merge($hidden(Post::query()->published())->pluck('slug')->map(fn ($s) => "/blog/{$s}"))
            ->merge($hidden(Sign::query()->where('is_active', true))->pluck('code')->map(fn ($s) => "/safety-signs/{$s}"));

        if (Language::query()->where('code', 'ar')->where('is_active', true)->exists()) {
            $paths = $paths->merge($paths->map(fn (string $p) => '/ar'.($p === '/' ? '' : $p)));
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            .$paths->map(fn (string $p) => '<url><loc>'.e(url($p)).'</loc></url>')->implode('')
            .'</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}

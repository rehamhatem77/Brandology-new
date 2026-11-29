<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PageRequest;
use App\Models\Media;
use App\Models\Page;
use App\Models\PageSection;
use App\Support\SectionTypes;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** The pages of the site: their title, search-engine fields and list of sections. */
class PageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/pages/index', [
            'pages' => Page::query()->withCount('sections')->orderByDesc('is_system')->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (Page $page) => [
                    'id' => $page->id,
                    'title' => $page->tr('title'),
                    'path' => $page->path(),
                    'isSystem' => $page->is_system,
                    'status' => $page->status,
                    'sections' => $page->sections_count,
                    'updated' => $page->updated_at?->diffForHumans(),
                ]),
        ]);
    }

    public function store(PageRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $page = Page::query()->create([
            'slug' => $data['slug'],
            'status' => 'draft',
            'sort_order' => (int) Page::query()->max('sort_order') + 1,
        ]);
        $page->syncTranslations($data['translations']);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return to_route('admin.pages.edit', $page);
    }

    public function edit(Page $page): Response
    {
        $sections = $page->sections()->get();
        $types = SectionTypes::all();

        $mediaIds = $sections->flatMap(fn (PageSection $s) => collect($types[$s->type]['settings'] ?? [])
            ->filter(fn ($f) => in_array($f['type'], ['media', 'gallery'], true))
            ->flatMap(fn ($f) => (array) ($s->settings[$f['name']] ?? [])))
            ->merge($page->seo->pluck('og_image_id'))
            ->filter()->unique();

        return Inertia::render('admin/pages/edit', [
            'page' => [
                'id' => $page->id,
                'slug' => $page->slug,
                'path' => $page->path(),
                'isSystem' => $page->is_system,
                'status' => $page->status,
                'translations' => $page->translationValues(['title']),
                'seo' => $page->seoValues(),
            ],
            'sections' => $sections->filter(fn (PageSection $s) => isset($types[$s->type]))->map(fn (PageSection $s) => [
                'id' => $s->id,
                'type' => $s->type,
                'is_active' => $s->is_active,
                'settings' => (object) collect($types[$s->type]['settings'])->mapWithKeys(fn ($f) => [
                    $f['name'] => $s->settings[$f['name']] ?? ($f['default'] ?? ($f['type'] === 'gallery' ? [] : ($f['type'] === 'toggle' ? false : null))),
                ])->all(),
                'translations' => collect((array) config('site.locales'))->mapWithKeys(fn (string $locale) => [
                    $locale => (object) ($s->translations->firstWhere('locale', $locale)?->getAttribute('content') ?? []),
                ])->all(),
            ])->values(),
            'types' => $types,
            'media' => Media::query()->findMany($mediaIds)->mapWithKeys(fn (Media $m) => [$m->id => $m->url()])->all() ?: (object) [],
        ]);
    }

    public function update(PageRequest $request, Page $page): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($page, $data) {
            // The home page must stay online; fixed pages keep their address.
            $page->fill([
                'slug' => $page->is_system ? $page->slug : $data['slug'],
                'status' => $page->slug === 'home' ? 'published' : $data['status'],
            ])->save();
            $page->syncTranslations($data['translations']);
            $page->syncSeo($data['seo'] ?? []);
            $page->touch();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return to_route('admin.pages.edit', $page);
    }

    public function destroy(Page $page): RedirectResponse
    {
        abort_if($page->is_system, 403);

        $page->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return to_route('admin.pages.index');
    }
}

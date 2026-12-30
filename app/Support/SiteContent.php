<?php

namespace App\Support;

use App\Http\Resources\ClientGroupResource;
use App\Http\Resources\PostResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\SignResource;
use App\Models\Category;
use App\Models\Language;
use App\Models\Media;
use App\Models\MenuItem;
use App\Models\Page;
use App\Models\PageSection;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\Sign;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Collection;

/** Everything the public pages read from the database, in the language of the request. */
class SiteContent
{
    /**
     * Data every public page needs: header, footer, services and the look of the site.
     *
     * @return array<string, mixed>
     */
    public static function shared(): array
    {
        $services = Service::query()->where('is_active', true)
            ->with(['image', 'category', 'faqs'])
            ->orderBy('sort_order')->orderBy('id')->get();

        $menu = fn (string $location) => MenuItem::query()->in($location)->where('is_active', true)->get()
            ->map(fn (MenuItem $item) => ['url' => $item->url, 'label' => $item->tr('label'), 'newTab' => $item->new_tab])
            ->all();

        $logo = ($id = Settings::get('general.logo')) ? Media::query()->find((int) $id)?->url() : null;

        return [
            'services' => self::resolve(ServiceResource::collection($services)),
            'menus' => ['header' => $menu('header'), 'footer' => $menu('footer')],
            'settings' => [
                'name' => Settings::localized('general.site_name'),
                'logo' => $logo ?: '/logo.png',
                'tagline' => Settings::localized('general.tagline'),
                'copyright' => Settings::localized('general.copyright'),
                'established' => Settings::localized('general.established'),
                'phone' => (string) Settings::get('contact.phone', ''),
                'whatsapp' => preg_replace('/\D/', '', (string) Settings::get('contact.whatsapp', '')),
                'email' => (string) Settings::get('contact.email', ''),
                'address' => Settings::localized('contact.address'),
                'hours' => Settings::localized('contact.hours'),
                'hoursLong' => Settings::localized('contact.hours_long'),
                'social' => [
                    'facebook' => Settings::get('social.facebook'),
                    'instagram' => Settings::get('social.instagram'),
                    'linkedin' => Settings::get('social.linkedin'),
                ],
            ],
            'appearance' => self::appearance(),
            'languages' => Language::query()->where('is_active', true)->orderBy('sort_order')
                ->get(['code', 'native_name', 'direction'])->all(),
        ];
    }

    /** @return array<string, mixed> */
    public static function appearance(): array
    {
        $colors = fn (string $mood) => [
            'surface' => Settings::get("appearance.{$mood}_surface"),
            'surface2' => Settings::get("appearance.{$mood}_surface2"),
            'fg' => Settings::get("appearance.{$mood}_text"),
            'dim' => Settings::get("appearance.{$mood}_muted"),
            'line' => Settings::get("appearance.{$mood}_line"),
        ];

        $cookie = request()->cookie('brd_theme');
        $allow = (bool) Settings::get('appearance.allow_toggle', true);

        return [
            'theme' => $allow && in_array($cookie, ['light', 'dark'], true)
                ? $cookie
                : Settings::get('appearance.default_theme', 'light'),
            'allowToggle' => $allow,
            'brand' => [
                'orange' => Settings::get('appearance.color_orange'),
                'yellow' => Settings::get('appearance.color_yellow'),
                'black' => Settings::get('appearance.color_black'),
            ],
            'light' => $colors('light'),
            'dark' => $colors('dark'),
        ];
    }

    /**
     * A page and its visible sections.
     *
     * @return array{page: array<string, mixed>, collections: array<string, mixed>}
     */
    public static function page(Page $page): array
    {
        $sections = $page->sections()->where('is_active', true)->get();

        $mediaIds = $sections->flatMap(function (PageSection $section) {
            $ids = [];

            foreach (SectionTypes::find($section->type)['settings'] ?? [] as $field) {
                if (in_array($field['type'], ['media', 'gallery'], true)) {
                    $ids = [...$ids, ...(array) ($section->settings[$field['name']] ?? [])];
                }
            }

            return $ids;
        })->filter()->unique();

        $media = Media::query()->findMany($mediaIds)->keyBy('id');
        $needs = [];

        $out = $sections->map(function (PageSection $section) use ($media, &$needs) {
            $definition = SectionTypes::find($section->type);

            if ($definition === null) {
                return null;
            }

            $needs = [...$needs, ...$definition['needs']];

            return [
                'id' => $section->id,
                'type' => $section->type,
                'content' => (object) self::sectionContent($section, $definition['content']),
                'settings' => (object) self::sectionSettings($section, $definition['settings'], $media),
            ];
        })->filter()->values()->all();

        return [
            'page' => ['slug' => $page->slug, 'title' => $page->tr('title'), 'sections' => $out],
            'collections' => self::collections(array_unique($needs)),
        ];
    }

    /**
     * Wording of one section: each empty field falls back to the default language.
     *
     * @param  array<array-key, array<string, mixed>>  $fields
     * @return array<string, mixed>
     */
    public static function sectionContent(PageSection $section, array $fields): array
    {
        $current = $section->translations->firstWhere('locale', app()->getLocale())?->getAttribute('content') ?? [];
        $fallback = $section->translations->firstWhere('locale', config('site.fallback'))?->getAttribute('content') ?? [];
        $out = [];

        foreach ($fields as $field) {
            $name = $field['name'];
            $value = $current[$name] ?? null;

            if ($value === null || $value === '' || $value === []) {
                $value = $fallback[$name] ?? (in_array($field['type'], ['list', 'repeater', 'blocks'], true) ? [] : '');
            }

            $out[$name] = $value;
        }

        return $out;
    }

    /**
     * @param  array<array-key, array<string, mixed>>  $fields
     * @param  Collection<int, Media>  $media
     * @return array<string, mixed>
     */
    private static function sectionSettings(PageSection $section, array $fields, Collection $media): array
    {
        $out = [];

        foreach ($fields as $field) {
            $name = $field['name'];
            $value = $section->settings[$name] ?? ($field['default'] ?? null);

            $out[$name] = match ($field['type']) {
                'media' => $media->get((int) $value)?->url(),
                'gallery' => collect((array) $value)->map(fn ($id) => $media->get((int) $id)?->url())->filter()->values()->all(),
                default => $value,
            };
        }

        return $out;
    }

    /**
     * @param  array<array-key, string>  $needs
     * @return array<string, mixed>
     */
    public static function collections(array $needs): array
    {
        $out = [];

        foreach ($needs as $need) {
            match ($need) {
                'projects' => $out['projects'] = self::projects(),
                'posts' => $out += ['posts' => self::posts(), 'postCategories' => self::categories('post')],
                'signs' => $out += [
                    'signs' => self::signs(),
                    'signMeta' => self::signMeta(),
                ],
                'signCatalogue' => $out += self::signCatalogue(request()),
                'clients' => $out['clientGroups'] = self::clientGroups(),
                'testimonials' => $out['testimonials'] = Testimonial::query()->where('is_active', true)->orderBy('sort_order')->get()
                    ->map(fn (Testimonial $t) => ['id' => $t->id, 'quote' => $t->tr('quote'), 'author' => $t->tr('author')])->all(),
                default => null,
            };
        }

        return $out;
    }

    /** @return array<int, mixed> */
    public static function projects(): array
    {
        return self::resolve(ProjectResource::collection(
            Project::query()->published()->with(['image', 'services','gallery'])->get(),
        ));
    }

    /** @return array<int, mixed> */
    public static function posts(): array
    {
        return self::resolve(PostResource::collection(
            Post::query()->published()->with(['image', 'category'])->get(),
        ));
    }

    /** @return array<int, mixed> */
    public static function signs(): array
    {
        return self::resolve(SignResource::collection(
            Sign::query()->where('is_active', true)->with(['image', 'gallery', 'type', 'materials', 'sectors'])
                ->orderBy('sort_order')->orderBy('id')->get(),
        ));
    }

    /** @return array<string, mixed> the filter choices of the sign catalogue */
    private static function signMeta(): array
    {
        return [
            'types' => self::categories('sign_type'),
            'materials' => self::categories('sign_material'),
            'sectors' => self::categories('sign_sector'),
        ];
    }

    /** Signs shown on one page of the catalogue. */
    public const SIGNS_PER_PAGE = 9;

    /**
     * One page of the sign catalogue. The filters (?type[]=, ?mat[]=, ?sec[]=) and the page (?page=)
     * are applied here, so the browser only receives the signs it shows.
     *
     * @return array{signs: array<int, mixed>, signMeta: array<string, mixed>, signPage: array<string, mixed>}
     */
    public static function signCatalogue(Request $request): array
    {
        $filters = [];

        foreach (['type', 'mat', 'sec'] as $key) {
            $filters[$key] = collect((array) $request->query($key))
                ->filter(fn ($v) => is_string($v) && $v !== '')->map(fn (string $v) => mb_substr($v, 0, 100))
                ->unique()->values()->take(50)->all();
        }

        $query = Sign::query()->where('is_active', true)
            ->when($filters['type'], fn ($q, $slugs) => $q->whereHas('type', fn ($t) => $t->whereIn('slug', $slugs)))
            ->when($filters['mat'], fn ($q, $slugs) => $q->whereHas('materials', fn ($t) => $t->whereIn('slug', $slugs)))
            ->when($filters['sec'], fn ($q, $slugs) => $q->whereHas('sectors', fn ($t) => $t->whereIn('slug', $slugs)));

        $total = (clone $query)->count();
        $last = max(1, (int) ceil($total / self::SIGNS_PER_PAGE));
        $page = min(max(1, (int) $request->query('page', 1)), $last);

        $signs = $query->with(['image', 'gallery', 'type', 'materials', 'sectors'])
            ->orderBy('sort_order')->orderBy('id')->forPage($page, self::SIGNS_PER_PAGE)->get();

        return [
            'signs' => self::resolve(SignResource::collection($signs)),
            'signMeta' => self::signMeta(),
            'signPage' => [
                'current' => $page,
                'last' => $last,
                'total' => $total,
                'all' => Sign::query()->where('is_active', true)->count(),
                'perPage' => self::SIGNS_PER_PAGE,
                'filters' => $filters,
            ],
        ];
    }

    /** @return array<int, array{id: string, label: string, description: string, color: string|null}> */
    public static function categories(string $type): array
    {
        return Category::query()->ofType($type)->where('is_active', true)->get()
            ->map(fn (Category $c) => [
                'id' => $c->slug,
                'label' => (string) $c->tr('name'),
                'description' => (string) $c->tr('description'),
                'color' => $c->color,
            ])->values()->all();
    }

    /** @return array<int, mixed> */
    public static function clientGroups(): array
    {
        $sectors = Category::query()->ofType('client_sector')->where('is_active', true)
            ->with(['clients' => fn ($q) => $q->where('is_active', true)->with('logo')->orderBy('sort_order')])
            ->get()
            ->filter(fn (Category $c) => $c->clients->isNotEmpty())
            ->values();

        return self::resolve(ClientGroupResource::collection($sectors));
    }

    /**
     * Search-engine and sharing tags of a page.
     *
     * @param  Page|Service|Project|Post|Sign|null  $record
     * @param  array{title?: string, description?: string, image?: string|null}  $defaults
     * @return array<string, mixed>
     */
    public static function seo(mixed $record, array $defaults = []): array
    {
        $locale = app()->getLocale();
        $rows = $record?->seo()->with('ogImage')->get();
        $pick = function (string $field) use ($rows, $locale) {
            foreach (array_unique([$locale, config('site.fallback')]) as $code) {
                if ($value = $rows?->firstWhere('locale', $code)?->getAttribute($field)) {
                    return $value;
                }
            }

            return null;
        };

        $suffix = Settings::localized('seo.title_suffix');
        $title = (string) ($pick('meta_title') ?: ($defaults['title'] ?? ''));
        $title = $title === '' ? $suffix : (str_contains($title, $suffix) ? $title : "{$title} | {$suffix}");
        $description = (string) ($pick('meta_description') ?: ($defaults['description'] ?? '') ?: Settings::localized('seo.description'));

        $image = $pick('og_image_id')
            ? Media::query()->find((int) $pick('og_image_id'))?->url()
            : ($defaults['image'] ?? null);

        if (! $image && ($id = Settings::get('seo.og_image'))) {
            $image = Media::query()->find((int) $id)?->url();
        }

        $path = '/'.ltrim(request()->path(), '/');
        $bare = preg_replace('#^/ar(?=/|$)#', '', $path) ?: '/';
        $arabic = Language::query()->where('code', 'ar')->where('is_active', true)->exists();

        return [
            'title' => $title,
            'description' => $description,
            'keywords' => (string) ($pick('meta_keywords') ?: Settings::localized('seo.keywords')),
            'ogTitle' => (string) ($pick('og_title') ?: $title),
            'ogDescription' => (string) ($pick('og_description') ?: $description),
            'image' => $image ? url($image) : null,
            'canonical' => $pick('canonical_url') ?: url($path),
            'noIndex' => (bool) $pick('no_index') || ! Settings::get('seo.allow_indexing', false),
            'alternates' => $arabic ? ['en' => url($bare), 'ar' => url('/ar'.($bare === '/' ? '' : $bare))] : [],
        ];
    }

    /** @return array<int, mixed> */
    private static function resolve(AnonymousResourceCollection $collection): array
    {
        return array_values($collection->resolve(request()));
    }
}

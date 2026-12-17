<?php

namespace Database\Seeders;

use App\Contracts\Seoable;
use App\Contracts\Translatable;
use App\Models\Category;
use App\Models\Client;
use App\Models\Media;
use App\Models\MenuItem;
use App\Models\Page;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\Sign;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/** The starting content of the public site. Skipped entirely once the site has pages, so edits are kept. */
class ContentSeeder extends Seeder
{
    /** @var array<string, mixed> */
    private array $data;

    /** @var array<string, array<string, array<string, mixed>>> [locale][group] */
    private array $words = [];

    /** @var array<string, int> */
    private array $media = [];

    public function run(): void
    {
        if (Page::query()->exists()) {
            return;
        }

        $this->data = require database_path('seeders/content/data.php');

        DB::transaction(function () {
            $services = $this->services();
            $testimonial = $this->clients();
            $this->projects($services);
            $this->posts();
            $this->signs();
            $this->pages($testimonial);
            $this->menus();
        });
    }

    /* ---------------------------------------------------------------- helpers */

    private function word(string $locale, string $key): mixed
    {
        [$group, $path] = explode('.', $key, 2);
        $this->words[$locale][$group] ??= require database_path("seeders/content/{$locale}/{$group}.php");

        return data_get($this->words[$locale][$group], $path);
    }

    /**
     * Builds [locale => fields] from a map of field => wording key (or closure).
     *
     * @param  array<string, string|\Closure>  $map
     * @return array<string, array<string, mixed>>
     */
    private function both(array $map): array
    {
        $out = [];

        foreach (config('site.locales') as $locale) {
            foreach ($map as $field => $source) {
                $out[$locale][$field] = $source instanceof \Closure ? $source($locale) : $this->word($locale, $source);
            }
        }

        return $out;
    }

    private function photo(string $name): int
    {
        $id = $this->data['photos'][$name];

        return $this->external(
            "https://images.pexels.com/photos/{$id}/pexels-photo-{$id}.jpeg?auto=compress&cs=tinysrgb&w=1600",
            "{$name}.jpg",
        );
    }

    private function external(string $url, string $fileName): int
    {
        return $this->media[$url] ??= Media::query()->create([
            'external_url' => $url,
            'file_name' => $fileName,
            'mime_type' => 'image/jpeg',
        ])->id;
    }

    /** @param  array<string, array<string, mixed>>  $translations */
    private function translated(Model $model, array $translations): void
    {
        if ($model instanceof Translatable) {
            $model->syncTranslations($translations);
        }
    }

    /** @param  array<string, array<string, mixed>>  $names */
    private function category(string $type, string $slug, int $order, array $names, ?string $color = null): Category
    {
        $category = Category::query()->create(['type' => $type, 'slug' => $slug, 'sort_order' => $order, 'color' => $color]);
        $this->translated($category, $names);

        return $category;
    }

    /** @param  array<string, array<string, mixed>>  $translations */
    private function seo(Model $model, array $translations, string $titleField, string $textField): void
    {
        $seo = [];

        foreach ($translations as $locale => $values) {
            $seo[$locale] = [
                'meta_title' => $values[$titleField] ?? null,
                'meta_description' => mb_substr((string) ($values[$textField] ?? ''), 0, 300) ?: null,
            ];
        }

        if ($model instanceof Seoable) {
            $model->syncSeo($seo);
        }
    }

    /* ---------------------------------------------------------------- records */

    /** @return array<string, int> slug => id */
    private function services(): array
    {
        $categories = [];
        $order = 0;

        foreach ($this->data['service_categories'] as $slug => $names) {
            $categories[$slug] = $this->category('service', $slug, ++$order, [
                'en' => ['name' => $names['en']],
                'ar' => ['name' => $names['ar']],
            ])->id;
        }

        $ids = [];
        $order = 0;

        foreach ($this->data['services'] as $slug => [$category, $icon, $color, $card, $photo]) {
            $service = Service::query()->create([
                'category_id' => $categories[$category],
                'image_id' => $this->photo($photo),
                'slug' => $slug,
                'icon' => $icon,
                'color' => $color,
                'card_style' => $card,
                'sort_order' => ++$order,
            ]);

            $words = $this->both([
                'title' => "services.items.{$slug}.title",
                'summary' => "services.items.{$slug}.summary",
                'intro' => "services.items.{$slug}.intro",
                'features' => "services.items.{$slug}.features",
                'deliverables' => "services.items.{$slug}.deliverables",
            ]);
            $this->translated($service, $words);
            $service->syncSeo($this->data['seo']['services'][$slug]);

            foreach ($this->word('en', "services.items.{$slug}.faq") as $i => $faq) {
                $row = $service->faqs()->create(['sort_order' => $i + 1]);
                $this->translated($row, $this->both([
                    'question' => "services.items.{$slug}.faq.{$i}.q",
                    'answer' => "services.items.{$slug}.faq.{$i}.a",
                ]));
            }

            $ids[$slug] = $service->id;
        }

        return $ids;
    }

    private function clients(): int
    {
        $sector = 0;
        $order = 0;

        foreach ($this->data['clients'] as $slug => $names) {
            $category = $this->category('client_sector', $slug, ++$sector, $this->both(['name' => "clients.groups.{$slug}"]));

            foreach ($names as $name) {
                $client = Client::query()->create(['category_id' => $category->id, 'sort_order' => ++$order]);
                $this->translated($client, ['en' => ['name' => $name], 'ar' => ['name' => $name]]);
            }
        }

        $testimonial = Testimonial::query()->create(['sort_order' => 1]);
        $this->translated($testimonial, $this->both([
            'quote' => fn (string $l) => trim((string) $this->word($l, 'clients.page.quote'), '“”"'),
            'author' => 'clients.page.quoteBy',
        ]));

        return $testimonial->id;
    }

    /** @param  array<string, int>  $services */
    private function projects(array $services): void
    {
        $order = 0;

        foreach ($this->data['projects'] as $slug => [$cats, $photo]) {
            $case = $slug === 'offshore';

            $project = Project::query()->create([
                'slug' => $slug,
                'image_id' => $this->photo($photo),
                'cover_id' => $case ? $this->photo('platformRig') : null,
                'year' => $case ? 2025 : null,
                'sort_order' => ++$order,
            ]);

            $words = $this->both([
                'title' => "projects.items.{$slug}.title",
                'tag' => "projects.items.{$slug}.tag",
                'summary' => "projects.items.{$slug}.text",
            ]);

            if ($case) {
                $rows = fn (string $key, array $names) => fn (string $l) => array_map(
                    fn (array $row) => array_combine($names, $row),
                    $this->word($l, "projects.caseStudy.{$key}"),
                );
                $words = array_replace_recursive($words, $this->both([
                    'lead' => 'projects.caseStudy.lead',
                    'facts' => $rows('meta', ['label', 'value']),
                    'story' => $rows('cols', ['label', 'title', 'text']),
                    'results_label' => 'projects.caseStudy.resEyebrow',
                    'results_title' => 'projects.caseStudy.resTitle',
                    'results' => $rows('results', ['value', 'label']),
                ]));
                $project->gallery()->sync([
                    $this->photo('platformsAerial') => ['sort_order' => 1],
                    $this->photo('exitDark') => ['sort_order' => 2],
                    $this->photo('evacuation') => ['sort_order' => 3],
                ]);
            }

            $this->translated($project, $words);
            $this->seo($project, $words, 'title', 'summary');

            foreach ($cats as $i => $service) {
                $project->services()->attach($services[$service], ['sort_order' => $i + 1]);
            }
        }
    }

    private function posts(): void
    {
        $categories = [];
        $order = 0;

        foreach ($this->data['post_categories'] as $slug => $color) {
            $categories[$slug] = $this->category('post', $slug, ++$order, $this->both(['name' => "blog.categories.{$slug}"]), $color)->id;
        }

        $author = User::query()->value('id');

        foreach ($this->data['posts'] as $slug => [$category, $date, $photo]) {
            $post = Post::query()->create([
                'category_id' => $categories[$category],
                'author_id' => $author,
                'image_id' => $this->photo($photo),
                'slug' => $slug,
                'status' => 'published',
                'published_at' => $date,
            ]);

            $words = $this->both([
                'title' => "blog.posts.{$slug}.title",
                'excerpt' => "blog.posts.{$slug}.excerpt",
                'body' => "blog.posts.{$slug}.body",
            ]);
            $this->translated($post, $words);
            $this->seo($post, $words, 'title', 'excerpt');
        }
    }

    private function signs(): void
    {
        $types = $materials = $sectors = [];
        $order = 0;

        foreach ($this->data['sign_type_colors'] as $slug => $color) {
            $types[$slug] = $this->category('sign_type', $slug, ++$order, $this->both([
                'name' => "signs.types.{$slug}.label",
                'description' => "signs.types.{$slug}.shape",
            ]), $color)->id;
        }

        $order = 0;

        foreach (array_keys($this->word('en', 'signs.materials')) as $key) {
            $slug = strtolower((string) $key);
            $materials[$slug] = $this->category('sign_material', $slug, ++$order, $this->both([
                'name' => "signs.materials.{$key}.label",
                'description' => "signs.materials.{$key}.note",
            ]))->id;
        }

        $order = 0;

        foreach (array_keys($this->word('en', 'signs.sectors')) as $key) {
            $sectors[$key] = $this->category('sign_sector', (string) $key, ++$order, $this->both(['name' => "signs.sectors.{$key}"]))->id;
        }

        $order = 0;

        foreach ($this->data['signs'] as $code => $row) {
            [$type, $symbol, $mats, $secs] = $row;
            $sizes = $row[4] ?? ($type === 'warning' ? $this->data['sizes'] : array_slice($this->data['sizes'], 0, 3));

            $sign = Sign::query()->create([
                'type_id' => $types[$type],
                'code' => $code,
                'symbol' => $symbol,
                'sizes' => $sizes,
                'sort_order' => ++$order,
            ]);

            $words = $this->both(['name' => "signs.items.{$code}.name", 'usage' => "signs.items.{$code}.use"]);
            $this->translated($sign, $words);
            $this->seo($sign, $words, 'name', 'usage');

            foreach ($mats as $i => $material) {
                $sign->materials()->attach($materials[$material], ['sort_order' => $i + 1]);
            }

            foreach ($secs as $i => $sector) {
                $sign->sectors()->attach($sectors[$sector], ['sort_order' => $i + 1]);
            }
        }
    }

    /* ---------------------------------------------------------------- pages */

    private function pages(int $testimonial): void
    {
        $rows = fn (string $key, array $names) => fn (string $l) => array_map(
            fn (array $row) => array_combine($names, $row),
            $this->word($l, $key),
        );
        $k = fn (string $group, array $map) => collect($map)->map(fn ($v) => is_string($v) ? "{$group}.{$v}" : $v)->all();
        $same = fn (array $keys) => array_combine($keys, $keys);
        $hero = fn (string $prefix, bool $third = false) => $k($prefix, $same($third ? ['eyebrow', 'h1a', 'h1b', 'h1c', 'lead'] : ['eyebrow', 'h1a', 'h1b', 'lead']));
        $process = [
            'eyebrow' => 'common.process.eyebrow',
            'title' => 'common.process.title',
            'steps' => $rows('common.process.steps', ['title', 'text']),
        ];

        /*
         * slug => [title wording key, sections]
         * section => [type, content map, settings]
         */
        $pages = [
            'home' => ['nav.home', [
                ['home_hero', $k('home', $same(['eyebrow', 'h1a', 'h1b', 'h1c', 'lead', 'cta1', 'cta2']) + ['ring' => 'ringText']), ['cta1_url' => '/projects', 'cta2_url' => '/safety-signs']],
                ['stats', ['items' => $rows('home.stats', ['value', 'label'])], []],
                ['straps', ['top' => 'home.ticker2', 'bottom' => 'home.ticker'], []],
                ['about_intro', collect(['eyebrow', 'title', 'text', 'cta', 'cta2', 'note', 'captions'])->mapWithKeys(fn ($f) => [$f => "home.about.{$f}"])->all(),
                    ['images' => [$this->photo('teamMeeting'), $this->photo('pressMan'), $this->photo('installer')], 'cta_url' => '/about', 'cta2_url' => '/services']],
                ['service_fan', $k('home', ['eyebrow' => 'whatEyebrow', 'title' => 'whatTitle', 'lead' => 'whatLead']), []],
                ['featured_projects', $k('home', ['eyebrow' => 'workEyebrow', 'title' => 'workTitle', 'button' => 'allProjects']), ['limit' => 3]],
                ['safety_showcase', $k('home', [
                    'eyebrow' => 'safetyEyebrow', 'title' => 'safetyTitle', 'lead' => 'safetyLead', 'materials' => 'materials',
                    'button1' => 'browse', 'button2' => 'survey', 'badge' => fn () => 'ISO 7010 · W001', 'sectors' => $rows('home.sectors', ['title', 'text']),
                ]), ['image' => $this->photo('platformSunset'), 'button1_url' => '/safety-signs', 'button2_url' => '/quote']],
                ['clients_preview', $k('home', ['eyebrow' => 'clientsEyebrow', 'title' => 'clientsTitle', 'link' => 'allClients']), ['limit' => 3]],
                ['reasons', $k('home', ['eyebrow' => 'whyEyebrow', 'title' => 'whyTitle', 'items' => $rows('home.why', ['tag', 'title', 'text'])]), []],
                ['latest_posts', $k('home', ['eyebrow' => 'blogEyebrow', 'title' => 'blogTitle', 'button' => 'allPosts']), ['limit' => 3]],
                ['cta', $k('home', ['title' => 'ctaTitle', 'button' => 'ctaBtn']), ['url' => '/quote']],
            ]],
            'about' => ['about.crumb', [
                ['page_hero', $hero('about'), ['image' => $this->photo('teamMeeting'), 'show_buttons' => true]],
                ['story', $k('about', ['eyebrow' => 'storyEyebrow', 'title' => 'storyTitle', 'text' => 'story']), ['image' => $this->photo('teamTable')]],
                ['values', $k('about', ['eyebrow' => 'mvbEyebrow', 'title' => 'mvbTitle', 'items' => $rows('about.mvb', ['tag', 'title', 'text'])]), []],
                ['timeline', $k('about', ['eyebrow' => 'timeEyebrow', 'title' => 'timeTitle', 'lead' => 'timeLead', 'items' => $rows('about.timeline', ['year', 'title', 'text'])]), []],
                ['team', $k('about', ['eyebrow' => 'teamEyebrow', 'title' => 'teamTitle', 'items' => $rows('about.team', ['role', 'sub'])]),
                    ['images' => array_map(fn (int $n) => $this->external("https://picsum.photos/seed/team-{$n}/400/500", "team-{$n}.jpg"), [1, 2, 3, 4])]],
                ['cta', $k('about', ['title' => 'ctaTitle', 'button' => 'ctaBtn']), ['url' => '/contact']],
            ]],
            'services' => ['services.page.crumb', [
                ['page_hero', $hero('services.page', true), ['image' => $this->photo('pressMan'), 'show_buttons' => true]],
                ['service_list', [], []],
                ['process', $process, []],
                ['cta', $k('services.page', ['title' => 'ctaTitle', 'button' => 'ctaBtn']), ['url' => '/quote']],
            ]],
            'projects' => ['projects.page.crumb', [
                ['page_hero', $hero('projects.page'), ['image' => $this->photo('platformSunset'), 'show_buttons' => true]],
                ['project_grid', [], []],
                ['cta', $k('projects.page', ['title' => 'ctaTitle', 'button' => 'ctaBtn']), ['url' => '/quote']],
            ]],
            'safety-signs' => ['signs.page.crumb', [
                ['page_hero', $hero('signs.page'), ['image' => $this->photo('signHighVoltage'), 'show_buttons' => true]],
                ['sign_catalogue', [], []],
                ['promo_dark', $k('signs.page', ['eyebrow' => 'customEyebrow', 'title' => 'customTitle', 'lead' => 'customLead', 'button' => 'customBtn', 'badge' => 'madeIn']),
                    ['image' => $this->photo('workshop'), 'url' => '/quote']],
            ]],
            'clients' => ['clients.page.crumb', [
                ['page_hero', $hero('clients.page', true), ['image' => $this->photo('cairoSkyline'), 'show_buttons' => true]],
                ['client_wall', ['note' => 'clients.page.note'], []],
                ['testimonial', ['eyebrow' => 'clients.page.quoteEyebrow'], ['testimonial_id' => $testimonial]],
                ['cta', $k('clients.page', ['title' => 'ctaTitle', 'button' => 'ctaBtn']), ['url' => '/contact']],
            ]],
            'blog' => ['blog.page.crumb', [
                ['page_hero', $hero('blog.page'), ['image' => $this->photo('planner'), 'show_buttons' => true]],
                ['post_grid', [], []],
            ]],
            'contact' => ['contact.crumb', [
                ['page_hero', $hero('contact'), ['image' => $this->photo('cairoNile'), 'show_buttons' => false]],
                ['contact_form', ['hello' => 'contact.hello', 'map_label' => fn (string $l) => $l === 'ar' ? 'براندولوجي · المعادي، القاهرة' : 'Brandology · Maadi, Cairo'],
                    ['map' => $this->external('https://picsum.photos/seed/cairo-map/1400/540', 'cairo-map.jpg')]],
            ]],
            'quote' => ['quote.crumb', [
                ['page_hero', $hero('quote'), ['image' => $this->photo('swatchMeeting'), 'show_buttons' => false]],
                ['quote_builder', ['how' => 'quote.how', 'steps' => 'quote.steps'], []],
            ]],
        ];

        $order = 0;

        foreach ($pages as $slug => [$titleKey, $sections]) {
            $page = Page::query()->create(['slug' => $slug, 'is_system' => true, 'sort_order' => ++$order]);
            $titles = $this->both(['title' => $titleKey]);
            $this->translated($page, $titles);

            $seo = [];

            foreach ($sections as $i => [$type, $content, $settings]) {
                $section = $page->sections()->create(['type' => $type, 'sort_order' => $i + 1, 'settings' => $settings]);

                if ($content === []) {
                    continue;
                }

                $words = $this->both($content);
                $this->translated($section, collect($words)->map(fn (array $values) => ['content' => $values])->all());

                if ($i === 0) {
                    foreach ($words as $locale => $values) {
                        $seo[$locale] = [
                            'meta_title' => $slug === 'home'
                                ? trim($values['h1a'].$values['h1b'].' '.$values['h1c'])
                                : $titles[$locale]['title'],
                            'meta_description' => $values['lead'] ?? null,
                        ];
                    }
                }
            }

            $page->syncSeo($this->data['seo']['pages'][$slug] ?? $seo);
        }
    }

    private function menus(): void
    {
        foreach ($this->data['menus'] as $location => $items) {
            $order = 0;

            foreach ($items as $key => $url) {
                $item = MenuItem::query()->create(['location' => $location, 'url' => $url, 'sort_order' => ++$order]);
                $this->translated($item, $this->both(['label' => "nav.{$key}"]));
            }
        }
    }
}

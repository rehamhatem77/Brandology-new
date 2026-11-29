<?php

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\Sign;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed();
    $this->actingAs(member());
});

test('a new service appears on the site in both languages with its SEO fields', function () {
    $this->post('/admin/services', [
        'slug' => 'events', 'category_id' => Category::query()->ofType('service')->value('id'),
        'icon' => 'photo', 'color' => 'green', 'card_style' => 'black', 'sort_order' => 7, 'is_active' => true,
        'translations' => [
            'en' => ['title' => 'Events', 'summary' => 'Shows', 'features' => ['Stands', '', null]],
            'ar' => ['title' => 'الفعاليات', 'features' => []],
        ],
        'faqs' => [['question_en' => 'When?', 'answer_en' => 'Any time', 'question_ar' => 'متى؟', 'answer_ar' => 'في أي وقت'], []],
        'seo' => ['en' => ['meta_title' => 'Event agency in Cairo'], 'ar' => []],
    ])->assertSessionHasNoErrors();

    $service = Service::query()->where('slug', 'events')->sole();

    expect($service->tr('features', 'en'))->toBe(['Stands'])
        ->and($service->faqs)->toHaveCount(1)
        ->and(ActivityLog::query()->where('subject_type', 'Service')->where('action', 'created')->exists())->toBeTrue();

    $this->get('/services/events')->assertOk()->assertSee('Event agency in Cairo');
    // wording missing in Arabic falls back to English
    $this->get('/ar/services/events')->assertInertia(fn (Assert $page) => $page
        ->where('site.services.6.title', 'الفعاليات')
        ->where('site.services.6.summary', 'Shows')
        ->where('site.services.6.faq.0.q', 'متى؟'));
});

test('the form refuses missing titles, repeated addresses and unknown choices', function () {
    $this->post('/admin/services', ['slug' => 'web', 'icon' => 'rocket', 'color' => 'green', 'card_style' => 'black', 'translations' => ['en' => ['title' => '']]])
        ->assertSessionHasErrors(['slug', 'icon', 'translations.en.title']);
});

test('services can be edited and deleted', function () {
    $service = Service::query()->where('slug', 'photo')->first();
    $data = [
        'slug' => 'photo', 'icon' => 'photo', 'color' => 'grey', 'card_style' => 'yellow', 'is_active' => false,
        'translations' => ['en' => ['title' => 'Studio']],
    ];

    $this->put("/admin/services/{$service->id}", $data)->assertSessionHasNoErrors();
    expect($service->fresh()->tr('title', 'en'))->toBe('Studio')->and($service->fresh()->is_active)->toBeFalse();

    $this->delete("/admin/services/{$service->id}")->assertRedirect('/admin/services');
    expect(Service::query()->where('slug', 'photo')->exists())->toBeFalse();
});

test('a category in use cannot be deleted', function () {
    $used = Category::query()->ofType('post')->first();

    $this->delete("/admin/categories/{$used->id}?type=post");
    expect($used->fresh())->not->toBeNull();

    $this->post('/admin/categories?type=post', ['slug' => 'news', 'is_active' => true, 'translations' => ['en' => ['name' => 'News']]])
        ->assertSessionHasNoErrors();
    $new = Category::query()->ofType('post')->where('slug', 'news')->sole();
    $this->delete("/admin/categories/{$new->id}?type=post");
    expect($new->fresh())->toBeNull();
});

test('a project keeps the order of its services and gallery', function () {
    $project = Project::query()->where('slug', 'retail')->first();
    [$a, $b] = [Service::query()->where('slug', 'signs')->value('id'), Service::query()->where('slug', 'web')->value('id')];

    $this->put("/admin/projects/{$project->id}", [
        'slug' => 'retail', 'status' => 'published', 'services' => [$a, $b], 'gallery' => [3, 1],
        'translations' => ['en' => ['title' => 'Retail', 'results' => [['value' => '10', 'label' => 'Stores']]]],
    ])->assertSessionHasNoErrors();

    $project->refresh();
    expect($project->services->modelKeys())->toBe([$a, $b])
        ->and($project->gallery->modelKeys())->toBe([3, 1])
        ->and($project->year)->toBeNull()
        ->and($project->tr('results', 'en'))->toHaveCount(1);
});

test('an article shows only once published', function () {
    $this->post('/admin/posts', [
        'slug' => 'hello', 'status' => 'draft', 'published_at' => now()->format('Y-m-d'),
        'category_id' => Category::query()->ofType('post')->value('id'),
        'translations' => ['en' => ['title' => 'Hello', 'body' => [['p', 'Text'], ['ul', ['One', '']], ['h', '']]]],
    ])->assertSessionHasNoErrors();

    $post = Post::query()->where('slug', 'hello')->sole();
    expect($post->tr('body', 'en'))->toBe([['p', 'Text'], ['ul', ['One']]]);
    $this->get('/blog/hello')->assertNotFound();

    $post->update(['status' => 'published']);
    $this->get('/blog/hello')->assertOk();
});

test('a new sign joins the catalogue', function () {
    $this->post('/admin/signs', [
        'code' => 'W099', 'type_id' => Category::query()->ofType('sign_type')->value('id'), 'symbol' => 'excl',
        'materials' => [Category::query()->ofType('sign_material')->value('id')], 'sizes' => ['200×200 mm'], 'is_active' => true,
        'translations' => ['en' => ['name' => 'Test sign']],
    ])->assertSessionHasNoErrors();

    expect(Sign::query()->where('code', 'W099')->sole()->materials)->toHaveCount(1);
    $this->get('/safety-signs/W099')->assertOk();
});

test('menu links cannot carry scripts', function () {
    $data = ['location' => 'header', 'translations' => ['en' => ['label' => 'X']]];

    foreach (['javascript:alert(1)', '//evil.test', 'data:text/html,x'] as $url) {
        $this->post('/admin/menu-items', [...$data, 'url' => $url])->assertSessionHasErrors('url');
    }

    $this->post('/admin/menu-items', [...$data, 'url' => '/p/offers', 'is_active' => true])->assertSessionHasNoErrors();
    expect(MenuItem::query()->where('url', '/p/offers')->exists())->toBeTrue();
});

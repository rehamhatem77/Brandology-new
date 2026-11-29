<?php

use App\Models\Language;
use App\Models\Page;
use App\Models\Post;
use App\Models\Service;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed());

test('every public page is served from the database in both languages', function (string $path, string $component) {
    foreach ([$path, '/ar'.rtrim($path, '/')] as $address) {
        $this->get($address)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component, false));
    }
})->with([
    ['/', 'page'], ['/about', 'page'], ['/services', 'page'], ['/projects', 'page'], ['/safety-signs', 'page'],
    ['/clients', 'page'], ['/blog', 'page'], ['/contact', 'page'], ['/quote', 'page'],
    ['/services/web', 'service-detail'], ['/projects/offshore', 'project-detail'], ['/projects/retail', 'project-detail'],
    ['/blog/iso-7010', 'post'], ['/safety-signs/W001', 'sign-detail'],
]);

test('content and interface words arrive in the language of the address', function () {
    $this->get('/ar/services')->assertInertia(fn (Assert $page) => $page
        ->where('locale', 'ar')
        ->where('site.services.0.title', Service::query()->where('slug', 'social')->first()->tr('title', 'ar'))
        ->where('translations.nav.quote', __('nav.quote', [], 'ar'))
        ->missing('translations.admin'));
});

test('search engine tags are written by the server', function () {
    $this->get('/services/web')
        ->assertSee('<meta name="description"', false)
        ->assertSee('<link rel="canonical"', false)
        ->assertSee('hreflang="ar"', false);

    $this->get('/sitemap.xml')->assertOk()->assertSee('/ar/services/web', false);
});

test('old addresses are redirected', function () {
    $this->get('/projects/case-study')->assertRedirect('/projects/offshore');
    $this->get('/ar/services/packaging')->assertRedirect('/ar/services/print');
});

test('unknown or hidden content answers "not found"', function () {
    Service::query()->where('slug', 'web')->update(['is_active' => false]);
    Post::query()->where('slug', 'iso-7010')->update(['status' => 'draft']);
    Page::query()->where('slug', 'about')->update(['status' => 'draft']);

    foreach (['/nope', '/services/web', '/blog/iso-7010', '/about', '/p/missing'] as $path) {
        $this->get($path)->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('not-found', false));
    }
});

test('a hidden section disappears from the page', function () {
    $home = Page::query()->where('slug', 'home')->first();
    $total = $home->sections()->count();
    $home->sections()->where('type', 'stats')->update(['is_active' => false]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->has('page.sections', $total - 1));
});

test('arabic can be switched off', function () {
    Language::query()->where('code', 'ar')->update(['is_active' => false]);

    $this->get('/ar')->assertNotFound();
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->has('site.languages', 1));
});

test('the seeder can run again without duplicating or overwriting', function () {
    Service::query()->where('slug', 'web')->first()->syncTranslations(['en' => ['title' => 'Edited']]);
    $this->seed();

    expect(Service::query()->count())->toBe(6)
        ->and(Service::query()->where('slug', 'web')->first()->tr('title', 'en'))->toBe('Edited');
});

<?php

use App\Models\Page;
use App\Support\SectionTypes;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed();
    $this->actingAs(member());
    $this->home = Page::query()->where('slug', 'home')->first();
});

test('editing a section changes the page, spaces included', function () {
    $hero = $this->home->sections()->where('type', 'home_hero')->first();

    $this->putJson("/admin/pages/{$this->home->id}/sections/{$hero->id}", [
        'is_active' => true, 'cta1_url' => '/quote', 'cta2_url' => '/blog',
        'translations' => ['en' => ['h1a' => 'Signs that ', 'h1b' => 'shine.'], 'ar' => ['h1a' => 'لافتات ']],
    ])->assertRedirect();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('page.sections.0.content.h1a', 'Signs that ')
        ->where('page.sections.0.content.h1b', 'shine.')
        ->where('page.sections.0.settings.cta1_url', '/quote'));
    $this->get('/ar')->assertInertia(fn (Assert $page) => $page
        ->where('page.sections.0.content.h1a', 'لافتات ')
        ->where('page.sections.0.content.h1b', 'shine.'));
});

test('sections can be reordered, hidden, added and removed', function () {
    $ids = $this->home->sections()->pluck('id')->all();
    $reversed = array_reverse($ids);

    $this->put("/admin/pages/{$this->home->id}/sections/order", ['ids' => $reversed])->assertSessionHasNoErrors();
    expect($this->home->sections()->pluck('id')->all())->toBe($reversed);

    $this->patch("/admin/pages/{$this->home->id}/sections/{$ids[0]}/toggle");
    expect($this->home->sections()->find($ids[0])->is_active)->toBeFalse();

    $this->post("/admin/pages/{$this->home->id}/sections", ['type' => 'rich_text'])->assertSessionHasNoErrors();
    expect($this->home->sections()->count())->toBe(count($ids) + 1);

    $this->delete("/admin/pages/{$this->home->id}/sections/{$ids[0]}");
    expect($this->home->sections()->count())->toBe(count($ids));
});

test('a section of another page cannot be changed through this one', function () {
    $other = Page::query()->where('slug', 'about')->first()->sections()->first();

    $this->delete("/admin/pages/{$this->home->id}/sections/{$other->id}")->assertNotFound();
    $this->put("/admin/pages/{$this->home->id}/sections/order", ['ids' => [$other->id]])->assertSessionHasErrors('ids.0');
});

test('every kind of section can be added and saved', function () {
    foreach (array_keys(SectionTypes::all()) as $type) {
        $this->post("/admin/pages/{$this->home->id}/sections", ['type' => $type]);
        $section = $this->home->sections()->reorder()->latest('id')->first();
        $this->putJson("/admin/pages/{$this->home->id}/sections/{$section->id}", ['is_active' => true, 'translations' => ['en' => [], 'ar' => []]])
            ->assertSessionHasNoErrors();
    }

    $this->get('/')->assertOk();
});

test('a new page is built, published and removed', function () {
    $this->post('/admin/pages', ['slug' => 'offers', 'translations' => ['en' => ['title' => 'Offers']]])->assertSessionHasNoErrors();
    $page = Page::query()->where('slug', 'offers')->sole();
    $this->get('/p/offers')->assertNotFound();

    $this->put("/admin/pages/{$page->id}", [
        'slug' => 'offers', 'status' => 'published', 'translations' => ['en' => ['title' => 'Offers']],
        'seo' => ['en' => ['meta_title' => 'Our offers', 'no_index' => true]],
    ])->assertSessionHasNoErrors();
    $this->get('/p/offers')->assertOk()->assertSee('noindex, nofollow', false);

    $this->delete("/admin/pages/{$page->id}");
    expect(Page::query()->where('slug', 'offers')->exists())->toBeFalse();
});

test('built-in pages keep their address and cannot be deleted', function () {
    $this->delete("/admin/pages/{$this->home->id}")->assertForbidden();
    $this->put("/admin/pages/{$this->home->id}", ['slug' => 'x', 'status' => 'draft', 'translations' => ['en' => ['title' => 'Home']]]);

    expect($this->home->fresh()->slug)->toBe('home')->and($this->home->fresh()->status)->toBe('published');
});

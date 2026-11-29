<?php

use App\Models\ContactMessage;
use App\Models\Media;
use App\Models\Translation;
use App\Support\SettingsSchema;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed();
    $this->admin = member();
    $this->actingAs($this->admin);
});

test('edited wording reaches the site and the validation messages', function () {
    $this->putJson('/admin/translations', ['rows' => [
        ['group' => 'nav', 'key' => 'quote', 'values' => ['en' => 'Get a price', 'ar' => 'اطلب السعر']],
        ['group' => 'nav', 'key' => 'invented', 'values' => ['en' => 'x', 'ar' => 'x']],
    ]])->assertRedirect();

    expect(Translation::query()->where('key', 'invented')->exists())->toBeFalse();
    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('translations.nav.quote', 'Get a price'));
    $this->get('/ar')->assertInertia(fn (Assert $page) => $page->where('translations.nav.quote', 'اطلب السعر'));
});

test('contact details and colours are changed in the settings', function () {
    $this->put('/admin/settings/contact', ['phone' => '+20 111', 'whatsapp' => '20111', 'email' => 'hi@example.com', 'translations' => ['en' => ['address' => 'Giza']]])
        ->assertSessionHasNoErrors();
    $this->put('/admin/settings/appearance', [
        'default_theme' => 'dark', 'allow_toggle' => false,
        ...collect(SettingsSchema::group('appearance'))->where('type', 'color')->mapWithKeys(fn ($f) => [$f['name'] => '#112233'])->all(),
    ])->assertSessionHasNoErrors();

    $this->withUnencryptedCookie('brd_theme', 'light')->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('site.settings.phone', '+20 111')
        ->where('site.settings.address', 'Giza')
        // switching is off, so the visitor's cookie is ignored
        ->where('site.appearance.theme', 'dark')
        ->where('site.appearance.brand.orange', '#112233'));
});

test('the language and theme choices are saved to the account', function () {
    $this->patch('/preferences', ['locale' => 'ar', 'theme' => 'dark'])->assertSessionHasNoErrors();

    expect($this->admin->fresh()->only('locale', 'theme'))->toBe(['locale' => 'ar', 'theme' => 'dark']);

    $this->actingAs($this->admin->fresh())->get('/dashboard')
        ->assertSee('dir="rtl"', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'ar')
            ->where('translations.admin.nav.dashboard', 'الرئيسية'));
});

test('pictures are uploaded, described and removed; scripts are refused', function () {
    Storage::fake('public');

    $this->post('/admin/media', ['files' => [UploadedFile::fake()->createWithContent('x.svg', '<svg onload="alert(1)"/>')]])
        ->assertSessionHasErrors('files.0');

    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
    $this->post('/admin/media', ['files' => [UploadedFile::fake()->createWithContent('dot.png', $png)]])->assertSessionHasNoErrors();

    $media = Media::query()->whereNotNull('path')->sole();
    Storage::disk('public')->assertExists($media->path);
    expect($media->width)->toBe(1);

    $this->put("/admin/media/{$media->id}", ['alt' => ['en' => 'A dot', 'ar' => 'نقطة']])->assertSessionHasNoErrors();
    $this->getJson('/admin/media/list?search=dot')->assertJsonPath('data.0.alt.en.alt', 'A dot');

    $this->delete("/admin/media/{$media->id}");
    Storage::disk('public')->assertMissing($media->path);
});

test('the profile takes a picture and contact details', function () {
    Storage::fake('public');
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

    $this->patch('/settings/profile', [
        'name' => 'Sara', 'email' => $this->admin->email, 'job_title' => 'Manager', 'phone' => '123',
        'avatar' => UploadedFile::fake()->createWithContent('me.png', $png), 'avatar_media_id' => 1, 'role_id' => null,
    ])->assertSessionHasNoErrors();

    $user = $this->admin->fresh();
    expect($user->job_title)->toBe('Manager')
        ->and($user->avatarMedia?->file_name)->toBe('me.png')
        ->and($user->role_id)->not->toBeNull();
});

test('a message is marked read when opened and can be followed up', function () {
    $message = ContactMessage::query()->create(['name' => 'A', 'email' => 'a@example.com', 'message' => 'Hi']);

    $this->get("/admin/messages/{$message->id}")->assertOk();
    expect($message->fresh()->status)->toBe('read');

    $this->put("/admin/messages/{$message->id}", ['status' => 'replied', 'assigned_to' => $this->admin->id, 'notes' => 'Called'])
        ->assertSessionHasNoErrors();
    $this->put("/admin/messages/{$message->id}", ['status' => 'won'])->assertSessionHasErrors('status');

    expect($message->fresh()->notes)->toBe('Called');
});

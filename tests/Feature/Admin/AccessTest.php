<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed());

test('guests are sent to sign in', function (string $path) {
    $this->get($path)->assertRedirect(route('login'));
})->with(['/dashboard', '/admin/services', '/admin/pages', '/admin/settings/general', '/admin/users']);

test('a super administrator can open every screen', function (string $path) {
    $this->actingAs(member())->get($path)->assertOk();
})->with([
    '/dashboard', '/admin/services', '/admin/services/create', '/admin/services/1/edit', '/admin/projects/1/edit',
    '/admin/signs/1/edit', '/admin/posts/1/edit', '/admin/clients/1/edit', '/admin/testimonials/1/edit',
    '/admin/categories?type=post', '/admin/categories/create?type=sign_type', '/admin/menu-items/1/edit', '/admin/pages', '/admin/pages/1/edit',
    '/admin/media', '/admin/messages', '/admin/quotes', '/admin/translations', '/admin/translations?search=quote',
    '/admin/settings/general', '/admin/settings/contact', '/admin/settings/social', '/admin/settings/seo',
    '/admin/settings/languages', '/admin/settings/appearance', '/admin/users', '/admin/users/create', '/admin/roles/2/edit',
    '/settings/profile',
]);

test('each role only reaches its own areas', function () {
    $sales = member('sales');
    $this->actingAs($sales)->get('/admin/quotes')->assertOk();

    foreach (['/admin/services', '/admin/pages', '/admin/users', '/admin/settings/general', '/admin/settings/appearance', '/admin/translations'] as $path) {
        $this->actingAs($sales)->get($path)->assertForbidden();
    }

    $this->actingAs(member('editor'))->get('/admin/messages')->assertForbidden();
});

test('an account without a role sees an empty dashboard', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/dashboard')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('stats', [])->where('messages', null));
    $this->actingAs($user)->get('/admin/services')->assertForbidden();
});

test('switched-off accounts cannot sign in and are signed out', function () {
    $user = User::factory()->create(['is_active' => false]);

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);
    $this->assertGuest();

    $this->actingAs($user)->get('/dashboard')->assertRedirect(route('login'));
    $this->assertGuest();
});

test('there is no public sign-up', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', ['name' => 'X', 'email' => 'x@example.com', 'password' => 'password', 'password_confirmation' => 'password']);

    expect(User::query()->where('email', 'x@example.com')->exists())->toBeFalse();
});

test('a manager of users cannot reach above their own permissions', function () {
    $role = Role::query()->create(['slug' => 'office', 'name' => ['en' => 'Office']]);
    $role->permissions()->sync(Permission::query()->where('slug', 'users.manage')->pluck('id'));
    $office = User::factory()->create(['role_id' => $role->id]);
    $boss = member();
    $super = Role::query()->where('slug', Role::SUPER_ADMIN)->value('id');
    $editor = Role::query()->where('slug', 'editor')->value('id');
    $base = ['name' => 'New', 'email' => 'new@example.com', 'password' => 'password123', 'locale' => 'en', 'theme' => 'system', 'is_active' => true];

    $this->actingAs($office)->post('/admin/users', [...$base, 'role_id' => $super])->assertSessionHasErrors('role_id');
    $this->actingAs($office)->post('/admin/users', [...$base, 'role_id' => $editor])->assertSessionHasErrors('role_id');
    $this->actingAs($office)->put("/admin/users/{$boss->id}", [...$base, 'role_id' => $role->id])->assertForbidden();
    $this->actingAs($office)->delete("/admin/users/{$boss->id}")->assertForbidden();
    $this->actingAs($office)->put("/admin/roles/{$role->id}", ['name_en' => 'Office', 'slug' => 'office', 'permissions' => ['users.manage', 'settings.manage']])
        ->assertSessionHasErrors('permissions');
});

test('nobody locks themselves out', function () {
    $boss = member();
    $editor = Role::query()->where('slug', 'editor')->value('id');

    $this->actingAs($boss)->put("/admin/users/{$boss->id}", [
        'name' => $boss->name, 'email' => $boss->email, 'role_id' => $editor, 'locale' => 'en', 'theme' => 'system', 'is_active' => false,
    ])->assertSessionHasErrors(['role_id', 'is_active']);

    $this->actingAs($boss)->delete("/admin/users/{$boss->id}");
    $this->actingAs($boss)->delete('/settings/profile', ['password' => 'password']);

    expect($boss->fresh())->not->toBeNull();
});

test('the super administrator role cannot be edited or removed', function () {
    $id = Role::query()->where('slug', Role::SUPER_ADMIN)->value('id');

    $this->actingAs(member())->put("/admin/roles/{$id}", ['name_en' => 'X', 'slug' => 'x'])->assertForbidden();
    $this->actingAs(member())->delete("/admin/roles/{$id}");

    expect(Role::query()->whereKey($id)->exists())->toBeTrue();
});

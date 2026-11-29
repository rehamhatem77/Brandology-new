<?php

use App\Http\Controllers\Admin;
use App\Support\SettingsSchema;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
|
| Every area needs its own permission (see App\Models\Permission).
|
*/

Route::middleware(['auth', 'active', 'verified'])->group(function () {
    Route::get('dashboard', Admin\DashboardController::class)->name('dashboard');
    Route::patch('preferences', [Admin\PreferenceController::class, 'update'])->name('preferences.update');

    Route::prefix('admin')->name('admin.')->group(function () {
        /** List, create, edit and delete screens served by a ResourceController. */
        $resource = function (string $name, string $controller): void {
            Route::controller($controller)->prefix($name)->name("{$name}.")->group(function () {
                Route::get('/', 'index')->name('index');
                Route::get('create', 'create')->name('create');
                Route::post('/', 'store')->name('store');
                Route::get('{id}/edit', 'edit')->whereNumber('id')->name('edit');
                Route::put('{id}', 'update')->whereNumber('id')->name('update');
                Route::delete('{id}', 'destroy')->whereNumber('id')->name('destroy');
            });
        };

        Route::middleware('permission:catalog.manage')->group(function () use ($resource) {
            $resource('services', Admin\ServiceController::class);
            $resource('projects', Admin\ProjectController::class);
            $resource('signs', Admin\SignController::class);
            $resource('clients', Admin\ClientController::class);
            $resource('testimonials', Admin\TestimonialController::class);
        });

        Route::middleware('permission:blog.manage')->group(fn () => $resource('posts', Admin\PostController::class));

        Route::middleware('permission:catalog.manage,blog.manage')->group(fn () => $resource('categories', Admin\CategoryController::class));

        Route::middleware('permission:pages.manage')->group(function () use ($resource) {
            $resource('menu-items', Admin\MenuItemController::class);

            Route::get('pages', [Admin\PageController::class, 'index'])->name('pages.index');
            Route::post('pages', [Admin\PageController::class, 'store'])->name('pages.store');
            Route::get('pages/{page}/edit', [Admin\PageController::class, 'edit'])->name('pages.edit');
            Route::put('pages/{page}', [Admin\PageController::class, 'update'])->name('pages.update');
            Route::delete('pages/{page}', [Admin\PageController::class, 'destroy'])->name('pages.destroy');

            Route::scopeBindings()->controller(Admin\PageSectionController::class)->prefix('pages/{page}/sections')->name('pages.sections.')->group(function () {
                Route::post('/', 'store')->name('store');
                Route::put('order', 'reorder')->name('reorder');
                Route::put('{section}', 'update')->name('update');
                Route::patch('{section}/toggle', 'toggle')->name('toggle');
                Route::delete('{section}', 'destroy')->name('destroy');
            });
        });

        // Pictures are chosen from many forms, so any content permission may use the library.
        Route::middleware('permission:media.manage,catalog.manage,blog.manage,pages.manage,settings.manage,users.manage')->group(function () {
            Route::get('media/list', [Admin\MediaController::class, 'list'])->name('media.list');
            Route::post('media', [Admin\MediaController::class, 'store'])->name('media.store');
        });
        Route::middleware('permission:media.manage')->group(function () {
            Route::get('media', [Admin\MediaController::class, 'index'])->name('media.index');
            Route::put('media/{media}', [Admin\MediaController::class, 'update'])->name('media.update');
            Route::delete('media/{media}', [Admin\MediaController::class, 'destroy'])->name('media.destroy');
        });

        Route::middleware('permission:inbox.manage')->group(function () {
            foreach (['messages' => Admin\ContactMessageController::class, 'quotes' => Admin\QuoteController::class] as $name => $controller) {
                Route::controller($controller)->prefix($name)->name("{$name}.")->group(function () {
                    Route::get('/', 'index')->name('index');
                    Route::get('{id}', 'show')->whereNumber('id')->name('show');
                    Route::put('{id}', 'update')->whereNumber('id')->name('update');
                    Route::delete('{id}', 'destroy')->whereNumber('id')->name('destroy');
                });
            }
        });

        Route::middleware('permission:translations.manage')->group(function () {
            Route::get('translations', [Admin\TranslationController::class, 'index'])->name('translations.index');
            Route::put('translations', [Admin\TranslationController::class, 'update'])->name('translations.update');
        });

        Route::middleware('permission:settings.manage,appearance.manage')->group(function () {
            Route::get('settings/{group}', [Admin\SettingController::class, 'edit'])
                ->middleware('settings-group')->whereIn('group', SettingsSchema::GROUPS)->name('settings.edit');
            Route::put('settings/{group}', [Admin\SettingController::class, 'update'])
                ->whereIn('group', SettingsSchema::GROUPS)->name('settings.update');
        });

        Route::middleware('permission:users.manage')->group(function () use ($resource) {
            $resource('users', Admin\UserController::class);
            $resource('roles', Admin\RoleController::class);
        });
    });
});

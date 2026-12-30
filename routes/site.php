<?php

use App\Http\Controllers\Site;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Brandology site
|--------------------------------------------------------------------------
|
| Everything shown comes from the database (edit it in the dashboard). Every page exists
| twice: English at /page and Arabic at /ar/page; the SetLocale middleware picks the
| language from the address.
|
*/

$pages = static function (): void {
    // Fixed pages, each built from its sections.
    foreach (['home' => '/', 'about' => 'about', 'services' => 'services', 'projects' => 'projects', 'safety-signs' => 'safety-signs', 'clients' => 'clients', 'blog' => 'blog', 'contact' => 'contact', 'quote' => 'quote'] as $slug => $path) {
        Route::get($path, [Site\PageController::class, 'show'])->defaults('slug', $slug)->name($slug);
    }

    // Pages added in the dashboard.
    Route::get('p/{slug}', [Site\PageController::class, 'custom'])->name('pages.show');

    // Printing and packaging are one service now.
    Route::get('services/packaging', fn () => redirect(app()->getLocale() === 'ar' ? '/ar/services/print' : '/services/print', 301));
    Route::get('services/{id}', [Site\ServiceController::class, 'show'])->name('services.show');
    // The case study used to have a fixed address.
    Route::get('projects/case-study', fn () => redirect(app()->getLocale() === 'ar' ? '/ar/projects/offshore' : '/projects/offshore', 301));
    // Route::get('projects/{slug}', [Site\ProjectController::class, 'show'])->name('projects.show');
    Route::get('safety-signs/{code}', [Site\SignController::class, 'show'])->name('safety-signs.show');
    Route::get('blog/{id}', [Site\PostController::class, 'show'])->name('blog.show');

    Route::post('contact', [Site\ContactController::class, 'store'])->middleware('throttle:forms')->name('contact.store');
    Route::post('quote', [Site\QuoteController::class, 'store'])->middleware('throttle:forms')->name('quote.store');
};

Route::get('sitemap.xml', Site\SitemapController::class)->name('sitemap');

// Any other address shows the site's own "not found" screen.
Route::fallback([Site\PageController::class, 'missing'])->middleware('language');

Route::middleware('language')->group(function () use ($pages) {
    // English
    Route::group([], $pages);

    // Arabic (right-to-left): same pages under /ar, route names prefixed with "ar."
    Route::prefix('ar')->name('ar.')->group($pages);
});

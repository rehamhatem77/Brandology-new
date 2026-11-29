<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Chooses the language of the request. The public site follows the address (/about is English,
 * /ar/about is Arabic); the dashboard and sign-in screens follow the person's saved choice.
 */
class SetLocale
{
    /** @param  Closure(Request): (Response)  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $segment = $request->segment(1);
        $locales = (array) config('site.locales');

        $locale = in_array($segment, (array) config('site.app_segments'), true)
            ? ($request->user()->locale ?? $request->cookie('brd_locale'))
            : $segment;

        App::setLocale(is_string($locale) && in_array($locale, $locales, true) ? $locale : (string) config('site.fallback'));

        return $next($request);
    }
}

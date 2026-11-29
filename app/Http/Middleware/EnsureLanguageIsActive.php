<?php

namespace App\Http\Middleware;

use App\Models\Language;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** A language switched off in the dashboard is not served. */
class EnsureLanguageIsActive
{
    /** @param  Closure(Request): (Response)  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = app()->getLocale();

        abort_if(
            $locale !== config('site.fallback') && Language::query()->where('code', $locale)->where('is_active', false)->exists(),
            404,
        );

        return $next($request);
    }
}

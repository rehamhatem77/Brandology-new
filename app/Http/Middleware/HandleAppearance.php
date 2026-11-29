<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Symfony\Component\HttpFoundation\Response;

/** Light or dark dashboard: the person's saved choice, else the browser's cookie. */
class HandleAppearance
{
    /** @param  Closure(Request): (Response)  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $appearance = $request->user()->theme ?? $request->cookie('appearance');

        View::share('appearance', in_array($appearance, ['light', 'dark'], true) ? $appearance : 'system');

        return $next($request);
    }
}

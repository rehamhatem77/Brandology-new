<?php

namespace App\Http\Middleware;

use App\Support\SettingsSchema;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Each settings tab asks for its own permission. */
class EnsureSettingsGroup
{
    /** @param  Closure(Request): (Response)  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $permission = SettingsSchema::permission((string) $request->route('group'));

        abort_unless((bool) $request->user()?->hasPermission($permission), 403);

        return $next($request);
    }
}

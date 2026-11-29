<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Route middleware "permission:<slug>[,<slug>]": the person needs one of the listed permissions. */
class EnsurePermission
{
    /** @param  Closure(Request): (Response)  $next */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        abort_unless($user !== null && array_filter($permissions, $user->hasPermission(...)) !== [], 403);

        return $next($request);
    }
}

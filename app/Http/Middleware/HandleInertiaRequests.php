<?php

namespace App\Http\Middleware;

use App\Http\Resources\AuthUserResource;
use App\Models\ContactMessage;
use App\Models\Quote;
use App\Support\SiteContent;
use App\Support\SiteTranslations;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Props shared with every screen. Closures run only after the route has been handled,
     * so the language and the signed-in person are final.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $isSite = ! in_array($request->segment(1), (array) config('site.app_segments'), true);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'locale' => fn () => app()->getLocale(),
            'direction' => fn () => app()->getLocale() === 'ar' ? 'rtl' : 'ltr',
            'translations' => fn () => SiteTranslations::groups(
                $isSite ? (array) config('site.translation_groups') : ['admin'],
            ),
            'site' => fn () => $isSite ? SiteContent::shared() : null,
            'auth' => [
                'user' => fn () => ($user = $request->user())
                    ? (new AuthUserResource($user->loadMissing(['role.permissions', 'avatarMedia'])))->resolve($request)
                    : null,
            ],
            // Unread counts shown in the dashboard menu.
            'inbox' => fn () => ! $isSite && $request->user()?->hasPermission('inbox.manage')
                ? [
                    'messages' => ContactMessage::query()->where('status', 'new')->count(),
                    'quotes' => Quote::query()->where('status', 'new')->count(),
                ]
                : null,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}

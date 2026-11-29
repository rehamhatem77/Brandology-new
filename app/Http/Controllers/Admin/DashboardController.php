<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\Page;
use App\Models\Post;
use App\Models\Project;
use App\Models\Quote;
use App\Models\Service;
use App\Models\Sign;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $can = fn (string $permission) => (bool) $user?->hasPermission($permission);

        $stats = collect([
            ['key' => 'services', 'permission' => 'catalog.manage', 'model' => Service::class],
            ['key' => 'projects', 'permission' => 'catalog.manage', 'model' => Project::class],
            ['key' => 'signs', 'permission' => 'catalog.manage', 'model' => Sign::class],
            ['key' => 'clients', 'permission' => 'catalog.manage', 'model' => Client::class],
            ['key' => 'posts', 'permission' => 'blog.manage', 'model' => Post::class],
            ['key' => 'pages', 'permission' => 'pages.manage', 'model' => Page::class],
        ])->filter(fn (array $s) => $can($s['permission']))
            ->map(fn (array $s) => ['key' => $s['key'], 'count' => $s['model']::query()->count()])
            ->values();

        $inbox = $can('inbox.manage');

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'messages' => $inbox ? ContactMessage::query()->latest()->limit(6)->get()
                ->map(fn (ContactMessage $m) => [
                    'id' => $m->id, 'title' => $m->name, 'text' => str($m->message)->limit(80)->toString(),
                    'status' => $m->status, 'date' => $m->created_at?->diffForHumans(),
                ]) : null,
            'quotes' => $inbox ? Quote::query()->withCount('items')->latest()->limit(6)->get()
                ->map(fn (Quote $q) => [
                    'id' => $q->id, 'title' => $q->name, 'text' => $q->reference.' · '.trans_choice('admin.quotes.items', $q->items_count),
                    'status' => $q->status, 'date' => $q->created_at?->diffForHumans(),
                ]) : null,
            // Quote requests and messages of the last 14 days.
            'trend' => $inbox ? collect(range(13, 0))->map(function (int $ago) {
                $day = now()->subDays($ago);

                return [
                    'date' => $day->format('Y-m-d'),
                    'messages' => ContactMessage::query()->whereDate('created_at', $day)->count(),
                    'quotes' => Quote::query()->whereDate('created_at', $day)->count(),
                ];
            }) : null,
            'activity' => ActivityLog::query()->with('user')->latest()->limit(10)->get()
                ->map(fn (ActivityLog $log) => [
                    'id' => $log->id,
                    'user' => $log->user?->name,
                    'action' => $log->action,
                    'type' => $log->subject_type,
                    'label' => $log->subject_label,
                    'date' => $log->created_at?->diffForHumans(),
                ]),
        ]);
    }
}

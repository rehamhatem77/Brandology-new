<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateInboxRequest;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QuoteController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status');
        $search = trim((string) $request->query('search'));

        $items = Quote::query()->with(['items.material', 'items.sign', 'items.service'])->latest()->latest('id')
            ->when(in_array($status, Quote::STATUSES, true), fn (Builder $q) => $q->where('status', $status))
            ->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $w) => $w->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%")->orWhere('reference', 'like', "%{$search}%")))
            ->paginate(20)->withQueryString()
            ->through(fn (Quote $item) => [
                'id' => $item->id, 'name' => $item->name, 'email' => $item->email,
                'summary' => $item->reference.' · '.trans_choice('admin.quotes.items', $item->items->count()),
                'status' => $item->status, 'date' => $item->created_at?->format('Y-m-d H:i'),
            ]);

        return Inertia::render('admin/inbox/index', [
            'kind' => 'quotes',
            'items' => $items,
            'statuses' => Quote::STATUSES,
            'filters' => ['status' => $status, 'search' => $search],
        ]);
    }

    public function show(int $id): Response
    {
        $item = Quote::query()->with(['items.material', 'items.sign', 'items.service'])->findOrFail($id);

        if ($item->read_at === null) {
            $item->forceFill(['read_at' => now()])->save();
        }

        return Inertia::render('admin/inbox/show', [
            'kind' => 'quotes',
            'item' => [
                'id' => $item->id,
                'title' => $item->reference,
                'status' => $item->status,
                'notes' => $item->notes,
                'assigned_to' => $item->assigned_to,
                'message' => $item->message,
                'details' => [
                    'name' => $item->name, 'company' => $item->company, 'email' => $item->email, 'phone' => $item->phone,
                    'location' => $item->location, 'needed_by' => $item->needed_by?->format('Y-m-d'),
                    'installation' => $item->wants_installation ? __('admin.common.yes') : __('admin.common.no'),
                    'survey' => $item->wants_survey ? __('admin.common.yes') : __('admin.common.no'),
                    'language' => __('admin.languages.'.$item->locale),
                    'received' => $item->created_at?->format('Y-m-d H:i'),
                ],
                'items' => $item->items->map(fn ($line) => [
                    'kind' => $line->kind, 'label' => $line->label, 'size' => $line->size,
                    'material' => $line->material?->tr('name'), 'quantity' => $line->quantity,
                ]),
            ],
            'statuses' => Quote::STATUSES,
            'users' => User::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateInboxRequest $request, int $id): RedirectResponse
    {
        Quote::query()->findOrFail($id)->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    public function destroy(int $id): RedirectResponse
    {
        Quote::query()->findOrFail($id)->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return to_route('admin.quotes.index');
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateInboxRequest;
use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status');
        $search = trim((string) $request->query('search'));

        $items = ContactMessage::query()->with('service')->latest()->latest('id')
            ->when(in_array($status, ContactMessage::STATUSES, true), fn (Builder $q) => $q->where('status', $status))
            ->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $w) => $w->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%")->orWhere('message', 'like', "%{$search}%")))
            ->paginate(20)->withQueryString()
            ->through(fn (ContactMessage $item) => [
                'id' => $item->id, 'name' => $item->name, 'email' => $item->email,
                'summary' => $item->subject ?: str($item->message)->limit(60)->toString(),
                'status' => $item->status, 'date' => $item->created_at?->format('Y-m-d H:i'),
            ]);

        return Inertia::render('admin/inbox/index', [
            'kind' => 'messages',
            'items' => $items,
            'statuses' => ContactMessage::STATUSES,
            'filters' => ['status' => $status, 'search' => $search],
        ]);
    }

    public function show(int $id): Response
    {
        $item = ContactMessage::query()->with('service')->findOrFail($id);

        if ($item->read_at === null) {
            // Opening a new message marks it as read.
            $item->forceFill(['read_at' => now(), 'status' => $item->status === 'new' ? 'read' : $item->status])->save();
        }

        return Inertia::render('admin/inbox/show', [
            'kind' => 'messages',
            'item' => [
                'id' => $item->id,
                'title' => $item->name,
                'status' => $item->status,
                'notes' => $item->notes,
                'assigned_to' => $item->assigned_to,
                'message' => $item->message,
                'details' => [
                    'name' => $item->name, 'company' => $item->company, 'email' => $item->email, 'phone' => $item->phone,
                    'subject' => $item->subject, 'language' => __('admin.languages.'.$item->locale),
                    'received' => $item->created_at?->format('Y-m-d H:i'),
                ],
                'items' => [],
            ],
            'statuses' => ContactMessage::STATUSES,
            'users' => User::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateInboxRequest $request, int $id): RedirectResponse
    {
        ContactMessage::query()->findOrFail($id)->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    public function destroy(int $id): RedirectResponse
    {
        ContactMessage::query()->findOrFail($id)->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return to_route('admin.messages.index');
    }
}

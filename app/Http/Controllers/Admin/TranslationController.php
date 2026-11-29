<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TranslationsRequest;
use App\Models\Translation;
use App\Support\DatabaseTranslationLoader;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** The fixed words of the site and the dashboard, English and Arabic side by side. */
class TranslationController extends Controller
{
    public function index(Request $request): Response
    {
        $groups = Translation::query()->distinct()->orderBy('group')->pluck('group');
        $group = (string) $request->query('group');
        $group = $groups->contains($group) ? $group : (string) ($groups->contains('common') ? 'common' : $groups->first());
        $search = trim((string) $request->query('search'));

        $keys = Translation::query()
            ->select('group', 'key')
            // A search looks through every group.
            ->when($search === '', fn (Builder $q) => $q->where('group', $group))
            ->when($search !== '', fn (Builder $q) => $q->where(
                fn (Builder $w) => $w->where('key', 'like', "%{$search}%")->orWhere('value', 'like', "%{$search}%"),
            ))
            ->groupBy('group', 'key')
            ->orderBy('group')->orderByRaw('min(id)')
            ->paginate(30)->withQueryString();

        $values = Translation::query()
            ->whereIn('key', collect($keys->items())->pluck('key'))
            ->whereIn('group', collect($keys->items())->pluck('group'))
            ->get()->groupBy(fn (Translation $t) => $t->group.'|'.$t->key);

        return Inertia::render('admin/translations', [
            'groups' => $groups,
            'group' => $group,
            'search' => $search,
            'rows' => $keys->through(fn (Translation $t) => [
                'group' => $t->group,
                'key' => $t->key,
                'values' => collect((array) config('site.locales'))->mapWithKeys(fn (string $l) => [
                    $l => $values->get($t->group.'|'.$t->key)?->firstWhere('locale', $l)->value ?? '',
                ])->all(),
            ]),
        ]);
    }

    public function update(TranslationsRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            foreach ($request->validated('rows') as $row) {
                // Only existing lines can be changed.
                if (! Translation::query()->where('group', $row['group'])->where('key', $row['key'])->exists()) {
                    continue;
                }

                foreach (config('site.locales') as $locale) {
                    Translation::query()->updateOrCreate(
                        ['locale' => $locale, 'group' => $row['group'], 'key' => $row['key']],
                        ['value' => $row['values'][$locale] ?? null],
                    );
                }
            }
        });

        DatabaseTranslationLoader::flush();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }
}

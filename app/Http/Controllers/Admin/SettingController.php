<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingsRequest;
use App\Models\Language;
use App\Models\Media;
use App\Support\FieldRules;
use App\Support\Settings;
use App\Support\SettingsSchema;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Site settings, one tab per group. The "appearance" tab has its own permission. */
class SettingController extends Controller
{
    public function edit(string $group): Response
    {
        $fields = SettingsSchema::group($group);
        abort_if($fields === null, 404);

        $values = [];

        foreach ($fields as $field) {
            $name = $field['name'];

            if ($group === 'languages') {
                $language = Language::query()->where('code', substr($name, 0, 2))->first();
                $values[$name] = $language?->getAttribute(substr($name, 3));

                continue;
            }

            $stored = Settings::all()["{$group}.{$name}"] ?? null;

            if (! empty($field['translatable'])) {
                foreach (config('site.locales') as $locale) {
                    $values['translations'][$locale][$name] = $stored[$locale] ?? null;
                }

                continue;
            }

            $values[$name] = $field['type'] === 'toggle' ? (bool) $stored : $stored;
        }

        $ids = collect($fields)->where('type', 'media')->map(fn ($f) => $values[$f['name']] ?? null)->filter();

        return Inertia::render('admin/settings', [
            'group' => $group,
            'groups' => $this->allowedGroups(),
            'fields' => $fields,
            'values' => (object) $values,
            'media' => Media::query()->findMany($ids)->mapWithKeys(fn (Media $m) => [$m->id => $m->url()])->all() ?: (object) [],
        ]);
    }

    public function update(SettingsRequest $request, string $group): RedirectResponse
    {
        $fields = SettingsSchema::group($group) ?? [];
        $data = $request->validated();

        DB::transaction(function () use ($fields, $data, $group) {
            foreach ($fields as $field) {
                $name = $field['name'];

                if ($group === 'languages') {
                    $code = substr($name, 0, 2);
                    $column = substr($name, 3);

                    if (array_key_exists($name, $data) && $data[$name] !== null) {
                        Language::query()->where('code', $code)->update([$column => $data[$name]]);
                    }

                    continue;
                }

                $value = ! empty($field['translatable'])
                    ? collect((array) config('site.locales'))->mapWithKeys(fn ($l) => [$l => $data['translations'][$l][$name] ?? null])->all()
                    : FieldRules::clean($field, $data[$name] ?? null);

                Settings::set("{$group}.{$name}", $value);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    /** @return list<string> */
    private function allowedGroups(): array
    {
        $user = request()->user();

        return array_values(array_filter(
            SettingsSchema::GROUPS,
            fn (string $group) => (bool) $user?->hasPermission(SettingsSchema::permission($group)),
        ));
    }
}

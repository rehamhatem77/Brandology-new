<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderSectionsRequest;
use App\Http\Requests\Admin\SectionRequest;
use App\Http\Requests\Admin\StoreSectionRequest;
use App\Models\Page;
use App\Models\PageSection;
use App\Support\FieldRules;
use App\Support\SectionTypes;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/** Add, edit, hide, reorder and remove the sections of a page. */
class PageSectionController extends Controller
{
    public function store(StoreSectionRequest $request, Page $page): RedirectResponse
    {
        $section = $page->sections()->create([
            'type' => $request->validated('type'),
            'sort_order' => (int) $page->sections()->max('sort_order') + 1,
            'settings' => [],
        ]);
        $page->touch();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.section_added')]);
        Inertia::flash('sectionId', $section->id);

        return back();
    }

    public function update(SectionRequest $request, Page $page, PageSection $section): RedirectResponse
    {
        $definition = SectionTypes::find($section->type);
        abort_if($definition === null, 404);

        $data = $request->validated();

        DB::transaction(function () use ($page, $section, $definition, $data) {
            $settings = [];

            foreach ($definition['settings'] as $field) {
                $settings[$field['name']] = FieldRules::clean($field, $data[$field['name']] ?? null);
            }

            $section->fill(['settings' => $settings, 'is_active' => $data['is_active']])->save();

            if ($definition['content'] !== []) {
                $translations = [];

                foreach (config('site.locales') as $locale) {
                    $content = [];

                    foreach ($definition['content'] as $field) {
                        $value = FieldRules::clean($field, $data['translations'][$locale][$field['name']] ?? null);

                        if ($value !== null && $value !== '' && $value !== []) {
                            // Leading and trailing spaces matter in split headlines, so keep them.
                            $content[$field['name']] = $value;
                        }
                    }

                    $translations[$locale] = ['content' => $content];
                }

                $section->syncTranslations($translations);
            }

            $page->touch();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return back();
    }

    public function reorder(ReorderSectionsRequest $request, Page $page): RedirectResponse
    {
        DB::transaction(function () use ($request, $page) {
            foreach ($request->validated('ids') as $position => $id) {
                $page->sections()->whereKey($id)->update(['sort_order' => $position + 1]);
            }

            $page->touch();
        });

        return back();
    }

    public function toggle(Page $page, PageSection $section): RedirectResponse
    {
        $section->update(['is_active' => ! $section->is_active]);
        $page->touch();

        return back();
    }

    public function destroy(Page $page, PageSection $section): RedirectResponse
    {
        $section->delete();
        $page->touch();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return back();
    }
}

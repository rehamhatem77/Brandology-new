<?php

namespace App\Http\Controllers\Admin;

use App\Contracts\Seoable;
use App\Contracts\Translatable;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ResourceRequest;
use App\Models\Media;
use App\Support\Field;
use App\Support\FieldRules;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * List, create, edit and delete for one kind of record. A concrete controller describes the
 * record (model, form fields, table columns) and the screens admin/resource/* draw it.
 */
abstract class ResourceController extends Controller
{
    /** Route and translation name, e.g. "services" (admin.services.* and admin.resources.services). */
    protected string $name;

    /** @var class-string<Model> */
    protected string $model;

    /** @var class-string<ResourceRequest> */
    protected string $request;

    /** The record has per-language search-engine fields. */
    protected bool $seo = false;

    /** @var list<string> translated columns the search box looks in */
    protected array $searchTranslations = ['title'];

    /** @var list<string> own columns the search box looks in */
    protected array $searchColumns = [];

    /** @return list<array<string, mixed>> */
    abstract public function fields(?Model $record = null): array;

    /** @return list<array{key: string, type: string}> */
    abstract protected function columns(): array;

    /** @return array<string, mixed> one table row, keyed like columns() */
    abstract protected function row(Model $record): array;

    public function hasSeo(): bool
    {
        return $this->seo;
    }

    /** The record an edit or update request is about. */
    public function record(Request $request): ?Model
    {
        $id = $request->route('id');

        return $id === null ? null : $this->query($request)->findOrFail((int) $id);
    }

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search'));
        $query = $this->query($request);

        if ($search !== '') {
            $like = "%{$search}%";

            $query->where(function (Builder $q) use ($like) {
                if ($this->searchTranslations !== []) {
                    $q->whereHas('translations', fn (Builder $t) => $t->where(function (Builder $w) use ($like) {
                        foreach ($this->searchTranslations as $column) {
                            $w->orWhereLike($column, $like);
                        }
                    }));
                }

                foreach ($this->searchColumns as $column) {
                    $q->orWhereLike($column, $like);
                }
            });
        }

        $rows = $query->paginate(20)->withQueryString()
            ->through(fn (Model $record) => ['id' => $record->getKey(), 'cells' => $this->row($record)]);

        return Inertia::render('admin/resource/index', [
            'resource' => $this->meta($request),
            'columns' => $this->columns(),
            'rows' => $rows,
            'search' => $search,
        ]);
    }

    public function create(Request $request): Response
    {
        return $this->form($request, null);
    }

    public function edit(Request $request): Response
    {
        return $this->form($request, $this->record($request));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = app($this->request)->validated();
        $record = $this->save($request, new $this->model, $data);

        return $this->saved($request, $record);
    }

    public function update(Request $request): RedirectResponse
    {
        $record = $this->record($request);
        abort_if($record === null, 404);

        $data = app($this->request)->validated();
        $this->save($request, $record, $data);

        return $this->saved($request, $record);
    }

    public function destroy(Request $request): RedirectResponse
    {
        $record = $this->record($request);
        abort_if($record === null, 404);

        if ($reason = $this->deleteBlocker($request, $record)) {
            return $this->toast('error', $reason);
        }

        $record->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.deleted')]);

        return to_route("admin.{$this->name}.index", $this->routeQuery($request));
    }

    /* ------------------------------------------------------------ for concrete controllers */

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return $this->model::query()->latest('id');
    }

    /** Why a record may not be deleted, or null. */
    protected function deleteBlocker(Request $request, Model $record): ?string
    {
        return null;
    }

    /**
     * Query string that keeps the list filtered (e.g. the category type).
     *
     * @return array<string, string>
     */
    protected function routeQuery(Request $request): array
    {
        return [];
    }

    /**
     * Values of an existing record, or the defaults of a new one.
     *
     * @return array<string, mixed>
     */
    protected function values(Request $request, ?Model $record): array
    {
        $values = [];
        $translated = [];

        foreach ($this->fields($record) as $field) {
            if (! empty($field['translatable'])) {
                $translated[] = $field['name'];

                continue;
            }

            $name = $field['name'];
            $values[$name] = $record ? $this->value($record, $name) : ($field['default'] ?? $this->emptyValue($field['type']));
        }

        if ($translated !== []) {
            $source = $record ?? new $this->model;

            if ($source instanceof Translatable) {
                $values['translations'] = $source->translationValues($translated);
            }
        }

        return $values;
    }

    /** One non-translated value of a record. */
    protected function value(Model $record, string $name): mixed
    {
        $value = $record->getAttribute($name);

        return $value instanceof \DateTimeInterface ? $value->format('Y-m-d') : $value;
    }

    /**
     * Writes the validated form into the record. Override relations() for linked tables.
     *
     * @param  array<string, mixed>  $data
     */
    protected function save(Request $request, Model $record, array $data): Model
    {
        return DB::transaction(function () use ($request, $record, $data) {
            $own = [];
            $translations = [];
            $related = [];

            foreach ($this->fields($record->exists ? $record : null) as $field) {
                $name = $field['name'];

                if (! empty($field['translatable'])) {
                    foreach (config('site.locales') as $locale) {
                        $translations[$locale][$name] = FieldRules::clean($field, $data['translations'][$locale][$name] ?? null);
                    }

                    continue;
                }

                if (! array_key_exists($name, $data)) {
                    continue;
                }

                $value = FieldRules::clean($field, $data[$name]);

                if (in_array($name, $this->relationFields(), true)) {
                    $related[$name] = $value;
                } else {
                    $own[$name] = $value ?? ($field['type'] === 'number' ? 0 : null);
                }
            }

            $record->fill([...$own, ...$this->extraAttributes($request, $record)])->save();

            if ($translations !== [] && $record instanceof Translatable) {
                $record->syncTranslations($translations);
                // Wording-only edits should count as a change of the record too.
                $record->touch();
            }

            if ($this->seo && isset($data['seo']) && $record instanceof Seoable) {
                $record->syncSeo($data['seo']);
            }

            $this->relations($record, $related);

            return $record;
        });
    }

    /** @return list<string> field names that are stored in other tables */
    protected function relationFields(): array
    {
        return [];
    }

    /** @return array<string, mixed> columns set by the application rather than the form */
    protected function extraAttributes(Request $request, Model $record): array
    {
        return [];
    }

    /** @param  array<string, mixed>  $related */
    protected function relations(Model $record, array $related): void {}

    /**
     * [id => sort order] for a belongs-to-many sync that keeps the chosen order.
     *
     * @param  list<int|string>  $ids
     * @return array<int|string, array{sort_order: int}>
     */
    protected function ordered(array $ids): array
    {
        $out = [];

        foreach ($ids as $i => $id) {
            $out[$id] = ['sort_order' => $i + 1];
        }

        return $out;
    }

    /* ------------------------------------------------------------ shared field sets */

    /** @return array<string, mixed> */
    protected function sortField(): array
    {
        return Field::make('sort_order', 'number', ['default' => 0]);
    }

    /** @return array<string, mixed> */
    protected function activeField(): array
    {
        return Field::make('is_active', 'toggle', ['default' => true]);
    }

    /* ------------------------------------------------------------ internal */

    private function emptyValue(string $type): mixed
    {
        return match ($type) {
            'list', 'gallery', 'multiselect', 'repeater', 'blocks' => [],
            'toggle' => false,
            default => null,
        };
    }

    /** @return array<string, mixed> */
    private function meta(Request $request): array
    {
        return [
            'name' => $this->name,
            'seo' => $this->seo,
            'query' => (object) $this->routeQuery($request),
        ];
    }

    private function form(Request $request, ?Model $record): Response
    {
        $fields = $this->fields($record);
        $values = $this->values($request, $record);

        $source = $record ?? new $this->model;

        if ($this->seo && $source instanceof Seoable) {
            $values['seo'] = $source->seoValues();
        }

        // Pictures already chosen, so the form can show them without another request.
        $ids = collect($fields)->filter(fn ($f) => in_array($f['type'], ['media', 'gallery'], true))
            ->flatMap(fn ($f) => (array) ($values[$f['name']] ?? []))
            ->merge(array_column($values['seo'] ?? [], 'og_image_id'))
            ->filter()->unique();

        return Inertia::render('admin/resource/form', [
            'resource' => $this->meta($request),
            'recordId' => $record?->getKey(),
            'fields' => $fields,
            'values' => (object) $values,
            'media' => Media::query()->findMany($ids)->mapWithKeys(fn (Media $m) => [$m->id => $m->url()])->all() ?: (object) [],
        ]);
    }

    private function saved(Request $request, Model $record): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => __('admin.messages.saved')]);

        return to_route("admin.{$this->name}.edit", [$record->getKey(), ...$this->routeQuery($request)]);
    }

    protected function toast(string $type, string $message): RedirectResponse
    {
        Inertia::flash('toast', ['type' => $type, 'message' => $message]);

        return back();
    }
}

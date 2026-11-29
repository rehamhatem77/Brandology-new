<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\ProjectRequest;
use App\Models\Client;
use App\Models\Project;
use App\Models\Service;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class ProjectController extends ResourceController
{
    protected string $name = 'projects';

    protected string $model = Project::class;

    protected string $request = ProjectRequest::class;

    protected bool $seo = true;

    protected array $searchColumns = ['slug'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('title', extra: ['required' => true]),
            F::text('tag'),
            F::text('summary', 'textarea'),
            F::text('lead', 'textarea', ['help' => 'case_study']),
            F::text('facts', 'repeater', ['fields' => [F::make('label'), F::make('value')]]),
            F::text('story', 'repeater', ['fields' => [F::make('label'), F::make('title'), F::make('text', 'textarea')]]),
            F::text('results_label'),
            F::text('results_title'),
            F::text('results', 'repeater', ['fields' => [F::make('value'), F::make('label')]]),
            F::make('slug', 'slug', ['required' => true]),
            F::make('status', 'select', ['required' => true, 'default' => 'published', 'options' => F::choices(['published', 'draft'])]),
            F::make('services', 'multiselect', ['required' => true, 'options' => F::options(
                Service::query()->orderBy('sort_order')->get()->mapWithKeys(fn (Service $s) => [$s->id => (string) $s->tr('title')]),
            )]),
            F::make('client_id', 'select', ['label' => 'client', 'options' => F::options(
                Client::query()->orderBy('sort_order')->get()->mapWithKeys(fn (Client $c) => [$c->id => (string) $c->tr('name')]),
            )]),
            F::make('year', 'number'),
            F::make('image_id', 'media'),
            F::make('cover_id', 'media'),
            F::make('gallery', 'gallery'),
            $this->sortField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'image', 'type' => 'image'],
            ['key' => 'title', 'type' => 'text'],
            ['key' => 'services', 'type' => 'text'],
            ['key' => 'sort_order', 'type' => 'text'],
            ['key' => 'status', 'type' => 'status'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Project $record */
        return [
            'image' => $record->image?->url(),
            'title' => $record->tr('title'),
            'services' => $record->services->map(fn (Service $s) => $s->tr('title'))->implode(' · '),
            'sort_order' => $record->sort_order,
            'status' => $record->status,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Project::query()->with(['image', 'services', 'gallery'])->orderBy('sort_order')->orderBy('id');
    }

    protected function value(Model $record, string $name): mixed
    {
        /** @var Project $record */
        return match ($name) {
            'services' => $record->services->modelKeys(),
            'gallery' => $record->gallery->modelKeys(),
            'year' => $record->year,
            default => parent::value($record, $name),
        };
    }

    protected function extraAttributes(Request $request, Model $record): array
    {
        // An empty year stays empty rather than becoming 0.
        return ['year' => $request->integer('year') ?: null];
    }

    protected function relationFields(): array
    {
        return ['services', 'gallery'];
    }

    protected function relations(Model $record, array $related): void
    {
        if (! $record instanceof Project) {
            return;
        }

        foreach ($related as $relation => $ids) {
            $record->{$relation}()->sync($this->ordered($ids));
        }
    }
}

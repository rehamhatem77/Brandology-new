<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\SignRequest;
use App\Models\Category;
use App\Models\Sign;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class SignController extends ResourceController
{
    protected string $name = 'signs';

    protected string $model = Sign::class;

    protected string $request = SignRequest::class;

    protected bool $seo = true;

    protected array $searchTranslations = ['name'];

    protected array $searchColumns = ['code'];

    public function fields(?Model $record = null): array
    {
        $sizes = ['200×200 mm', '300×300 mm', '450×450 mm', '600×600 mm'];

        return [
            F::text('name', extra: ['required' => true]),
            F::text('usage', 'textarea'),
            F::make('code', 'text', ['required' => true]),
            F::make('type_id', 'select', ['label' => 'sign_type', 'required' => true, 'options' => $this->categoryOptions('sign_type')]),
            F::make('symbol', 'select', ['options' => F::options(array_combine(Sign::SYMBOLS, Sign::SYMBOLS)), 'help' => 'symbol']),
            F::make('image_id', 'media'),
            F::make('gallery', 'gallery'),
            F::make('materials', 'multiselect', ['required' => true, 'options' => $this->categoryOptions('sign_material')]),
            F::make('sectors', 'multiselect', ['options' => $this->categoryOptions('sign_sector')]),
            F::make('sizes', 'list', ['required' => true, 'default' => $sizes]),
            $this->sortField(),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'code', 'type' => 'code'],
            ['key' => 'name', 'type' => 'text'],
            ['key' => 'type', 'type' => 'text'],
            ['key' => 'materials', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Sign $record */
        return [
            'code' => $record->code,
            'name' => $record->tr('name'),
            'type' => $record->type?->tr('name'),
            'materials' => $record->materials->map(fn (Category $c) => $c->tr('name'))->implode(' · '),
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Sign::query()->with(['type', 'materials', 'sectors', 'gallery'])->orderBy('sort_order')->orderBy('id');
    }

    protected function value(Model $record, string $name): mixed
    {
        /** @var Sign $record */
        return match ($name) {
            'materials' => $record->materials->modelKeys(),
            'sectors' => $record->sectors->modelKeys(),
            'gallery' => $record->gallery->modelKeys(),
            default => parent::value($record, $name),
        };
    }

    protected function relationFields(): array
    {
        return ['materials', 'sectors', 'gallery'];
    }

    protected function relations(Model $record, array $related): void
    {
        if (! $record instanceof Sign) {
            return;
        }

        foreach ($related as $relation => $ids) {
            $record->{$relation}()->sync($this->ordered($ids));
        }
    }

    /** @return list<array{value: int|string, label: string}> */
    private function categoryOptions(string $type): array
    {
        return F::options(Category::query()->ofType($type)->get()->mapWithKeys(fn (Category $c) => [$c->id => (string) $c->tr('name')]));
    }
}

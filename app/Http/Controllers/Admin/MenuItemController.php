<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\MenuItemRequest;
use App\Models\MenuItem;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class MenuItemController extends ResourceController
{
    protected string $name = 'menu-items';

    protected string $model = MenuItem::class;

    protected string $request = MenuItemRequest::class;

    protected array $searchTranslations = ['label'];

    protected array $searchColumns = ['url'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('label', extra: ['required' => true]),
            F::make('url', 'link', ['required' => true, 'help' => 'link']),
            F::make('location', 'select', ['required' => true, 'default' => 'header', 'options' => F::choices(MenuItem::LOCATIONS)]),
            $this->sortField(),
            $this->activeField(),
            F::make('new_tab', 'toggle'),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'label', 'type' => 'text'],
            ['key' => 'url', 'type' => 'code'],
            ['key' => 'location', 'type' => 'status'],
            ['key' => 'sort_order', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var MenuItem $record */
        return [
            'label' => $record->tr('label'),
            'url' => $record->url,
            'location' => $record->location,
            'sort_order' => $record->sort_order,
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return MenuItem::query()->orderByDesc('location')->orderBy('sort_order')->orderBy('id');
    }
}

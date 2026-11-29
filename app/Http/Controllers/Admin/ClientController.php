<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\ClientRequest;
use App\Models\Category;
use App\Models\Client;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class ClientController extends ResourceController
{
    protected string $name = 'clients';

    protected string $model = Client::class;

    protected string $request = ClientRequest::class;

    protected array $searchTranslations = ['name'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('name', extra: ['required' => true]),
            F::make('category_id', 'select', ['label' => 'sector', 'options' => $this->categoryOptions('client_sector'), 'required' => true]),
            F::make('logo_id', 'media'),
            F::make('website', 'link'),
            $this->sortField(),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'logo', 'type' => 'image'],
            ['key' => 'name', 'type' => 'text'],
            ['key' => 'sector', 'type' => 'text'],
            ['key' => 'sort_order', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Client $record */
        return [
            'logo' => $record->logo?->url(),
            'name' => $record->tr('name'),
            'sector' => $record->category?->tr('name'),
            'sort_order' => $record->sort_order,
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Client::query()->with(['logo', 'category'])->orderBy('sort_order')->orderBy('id');
    }

    /** @return list<array{value: int|string, label: string}> */
    private function categoryOptions(string $type): array
    {
        return F::options(Category::query()->ofType($type)->get()->mapWithKeys(fn (Category $c) => [$c->id => (string) $c->tr('name')]));
    }
}

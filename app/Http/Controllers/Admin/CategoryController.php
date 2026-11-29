<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\CategoryRequest;
use App\Models\Category;
use App\Models\Service;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class CategoryController extends ResourceController
{
    protected string $name = 'categories';

    protected string $model = Category::class;

    protected string $request = CategoryRequest::class;

    protected array $searchTranslations = ['name'];

    protected array $searchColumns = ['slug'];

    public function fields(?Model $record = null): array
    {
        return [
            F::text('name', extra: ['required' => true]),
            F::text('description', 'textarea'),
            F::make('slug', 'slug', ['required' => true]),
            F::make('color', 'select', ['options' => F::choices(Service::COLORS)]),
            $this->sortField(),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'name', 'type' => 'text'],
            ['key' => 'slug', 'type' => 'code'],
            ['key' => 'sort_order', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Category $record */
        return [
            'name' => $record->tr('name'),
            'slug' => $record->slug,
            'sort_order' => $record->sort_order,
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Category::query()->ofType($this->type($request));
    }

    /** @return array<string, string> */
    protected function routeQuery(Request $request): array
    {
        return ['type' => $this->type($request)];
    }

    protected function extraAttributes(Request $request, Model $record): array
    {
        return $record->exists ? [] : ['type' => $this->type($request)];
    }

    protected function deleteBlocker(Request $request, Model $record): ?string
    {
        /** @var Category $record */
        $used = $record->services()->exists() || $record->posts()->exists() || $record->clients()->exists() || $record->signs()->exists();

        return $used ? (string) __('admin.messages.in_use') : null;
    }

    /** Which list is being edited: ?type=post, sign_type… */
    private function type(Request $request): string
    {
        $type = (string) $request->query('type');

        return in_array($type, Category::TYPES, true) ? $type : Category::TYPES[0];
    }
}

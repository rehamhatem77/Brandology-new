<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\RoleRequest;
use App\Models\Permission;
use App\Models\Role;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class RoleController extends ResourceController
{
    protected string $name = 'roles';

    protected string $model = Role::class;

    protected string $request = RoleRequest::class;

    protected array $searchTranslations = [];

    protected array $searchColumns = ['slug', 'name'];

    public function fields(?Model $record = null): array
    {
        return [
            F::make('name_en', 'text', ['required' => true]),
            F::make('name_ar'),
            F::make('slug', 'slug', ['required' => true]),
            F::make('description_en', 'textarea'),
            F::make('description_ar', 'textarea'),
            F::make('permissions', 'multiselect', ['wide' => true, 'options' => array_map(
                fn (string $slug) => ['value' => $slug, 'label' => __('admin.permissions.'.str_replace('.', '_', $slug))],
                Permission::ALL,
            )]),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'name', 'type' => 'text'],
            ['key' => 'description', 'type' => 'text'],
            ['key' => 'permissions', 'type' => 'text'],
            ['key' => 'users', 'type' => 'text'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var Role $record */
        $description = $record->description ?? [];

        return [
            'name' => $record->label(),
            'description' => $description[app()->getLocale()] ?? $description['en'] ?? '',
            'permissions' => $record->slug === Role::SUPER_ADMIN ? count(Permission::ALL) : $record->permissions->count(),
            'users' => $record->users_count,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return Role::query()->with('permissions')->withCount('users')->orderBy('id');
    }

    protected function value(Model $record, string $name): mixed
    {
        /** @var Role $record */
        return match ($name) {
            'name_en', 'name_ar' => ($record->name ?? [])[substr($name, -2)] ?? null,
            'description_en', 'description_ar' => ($record->description ?? [])[substr($name, -2)] ?? null,
            'permissions' => $record->slug === Role::SUPER_ADMIN ? Permission::ALL : $record->permissions->pluck('slug')->all(),
            default => parent::value($record, $name),
        };
    }

    protected function save(Request $request, Model $record, array $data): Model
    {
        /** @var Role $record */
        // The super administrator role always keeps every permission.
        abort_if($record->slug === Role::SUPER_ADMIN, 403);

        $record->fill([
            'name' => ['en' => $data['name_en'], 'ar' => $data['name_ar'] ?? null],
            'description' => ['en' => $data['description_en'] ?? null, 'ar' => $data['description_ar'] ?? null],
            // Built-in roles keep their identifier.
            'slug' => $record->is_system ? $record->slug : $data['slug'],
        ])->save();

        $record->permissions()->sync(Permission::query()->whereIn('slug', $data['permissions'] ?? [])->pluck('id'));

        return $record;
    }

    protected function deleteBlocker(Request $request, Model $record): ?string
    {
        /** @var Role $record */
        if ($record->is_system) {
            return (string) __('admin.messages.system_role');
        }

        return $record->users()->exists() ? (string) __('admin.messages.in_use') : null;
    }
}

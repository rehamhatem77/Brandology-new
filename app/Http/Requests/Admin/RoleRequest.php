<?php

namespace App\Http\Requests\Admin;

use App\Models\Role;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class RoleRequest extends ResourceRequest
{
    protected function extraRules(?Model $record): array
    {
        $me = $this->user();

        return [
            'slug' => [Rule::unique(Role::class, 'slug')->ignore($record?->getKey())],
            // Nobody can give a role more than they have themselves.
            'permissions' => [function (string $attribute, mixed $value, Closure $fail) use ($me, $record) {
                $held = $record instanceof Role ? $record->permissions()->pluck('slug')->all() : [];
                $added = array_diff((array) $value, $held);

                if (array_diff($added, $me?->permissionSlugs() ?? []) !== []) {
                    $fail(__('admin.messages.permission_escalation'));
                }
            }],
        ];
    }
}

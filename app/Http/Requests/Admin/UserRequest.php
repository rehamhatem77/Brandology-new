<?php

namespace App\Http\Requests\Admin;

use App\Models\Role;
use App\Models\User;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserRequest extends ResourceRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower($this->input('email'))]);
        }
    }

    protected function extraRules(?Model $record): array
    {
        $me = $this->user();

        return [
            'email' => [Rule::unique(User::class, 'email')->ignore($record?->getKey())],
            'password' => [$record ? 'nullable' : 'required', Password::defaults()],
            // Only a super administrator hands out that role; nobody can lock themselves out.
            'role_id' => [function (string $attribute, mixed $value, Closure $fail) use ($me, $record) {
                $superId = Role::query()->where('slug', Role::SUPER_ADMIN)->value('id');

                if ((int) $value === (int) $superId && ! $me?->isSuperAdmin()) {
                    $fail(__('admin.messages.super_admin_only'));
                }

                $changed = (int) $value !== (int) $record?->getAttribute('role_id');
                $given = Role::query()->find((int) $value)?->permissions()->pluck('slug')->all() ?? [];

                if ($changed && array_diff($given, $me?->permissionSlugs() ?? []) !== []) {
                    $fail(__('admin.messages.permission_escalation'));
                }

                if ($record?->getKey() === $me?->getKey() && (int) $value !== (int) $me?->role_id) {
                    $fail(__('admin.messages.own_role'));
                }
            }],
            'is_active' => [function (string $attribute, mixed $value, Closure $fail) use ($me, $record) {
                if ($record?->getKey() === $me?->getKey() && ! filter_var($value, FILTER_VALIDATE_BOOL)) {
                    $fail(__('admin.messages.own_account'));
                }
            }],
        ];
    }
}

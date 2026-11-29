<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\Admin\UserRequest;
use App\Models\Role;
use App\Models\User;
use App\Support\Field as F;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class UserController extends ResourceController
{
    protected string $name = 'users';

    protected string $model = User::class;

    protected string $request = UserRequest::class;

    protected array $searchTranslations = [];

    protected array $searchColumns = ['name', 'email'];

    public function fields(?Model $record = null): array
    {
        return [
            F::make('name', 'text', ['required' => true]),
            F::make('email', 'email', ['required' => true]),
            F::make('password', 'password', ['help' => $record ? 'password_keep' : null]),
            F::make('role_id', 'select', ['label' => 'role', 'required' => true, 'options' => F::options(
                Role::query()->orderBy('id')->get()->mapWithKeys(fn (Role $r) => [$r->id => $r->label()]),
            )]),
            F::make('job_title'),
            F::make('phone'),
            F::make('avatar_media_id', 'media', ['label' => 'avatar']),
            F::make('locale', 'select', ['required' => true, 'default' => 'en', 'options' => F::options(['en' => 'English', 'ar' => 'العربية'])]),
            F::make('theme', 'select', ['required' => true, 'default' => 'system', 'options' => F::choices(['system', 'light', 'dark'])]),
            $this->activeField(),
        ];
    }

    protected function columns(): array
    {
        return [
            ['key' => 'avatar', 'type' => 'avatar'],
            ['key' => 'name', 'type' => 'text'],
            ['key' => 'email', 'type' => 'text'],
            ['key' => 'role', 'type' => 'text'],
            ['key' => 'last_login_at', 'type' => 'text'],
            ['key' => 'is_active', 'type' => 'bool'],
        ];
    }

    protected function row(Model $record): array
    {
        /** @var User $record */
        return [
            'avatar' => $record->avatarMedia?->url(),
            'name' => $record->name,
            'email' => $record->email,
            'role' => $record->role?->label(),
            'last_login_at' => $record->last_login_at?->diffForHumans(),
            'is_active' => $record->is_active,
        ];
    }

    /** @return Builder<covariant Model> */
    protected function query(Request $request): Builder
    {
        return User::query()->with(['role', 'avatarMedia'])->orderBy('id');
    }

    protected function value(Model $record, string $name): mixed
    {
        return $name === 'password' ? null : parent::value($record, $name);
    }

    protected function save(Request $request, Model $record, array $data): Model
    {
        /** @var User $record */
        $this->guard($request, $record);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $record->fill($data);

        if (! $record->exists) {
            // Accounts made here are trusted: no e-mail confirmation step.
            $record->forceFill(['email_verified_at' => now()]);
        }

        $record->save();

        return $record;
    }

    protected function deleteBlocker(Request $request, Model $record): ?string
    {
        /** @var User $record */
        $this->guard($request, $record);

        return $record->is($request->user()) ? (string) __('admin.messages.own_account') : null;
    }

    /** Nobody manages an account that can do more than they can. */
    private function guard(Request $request, User $record): void
    {
        $me = $request->user();

        abort_if(
            $record->exists && ! $me?->isSuperAdmin()
                && ($record->isSuperAdmin() || array_diff($record->permissionSlugs(), $me?->permissionSlugs() ?? []) !== []),
            403,
        );
    }
}

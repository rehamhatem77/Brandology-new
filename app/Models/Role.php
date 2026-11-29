<?php

namespace App\Models;

use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property array<string, string|null> $name
 * @property array<string, string|null>|null $description
 */
class Role extends Model
{
    use LogsActivity;

    public const SUPER_ADMIN = 'super-admin';

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['name' => 'array', 'description' => 'array', 'is_system' => 'boolean'];
    }

    /** @return BelongsToMany<Permission, $this> */
    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class);
    }

    /** @return HasMany<User, $this> */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function label(?string $locale = null): string
    {
        $name = $this->name ?? [];

        return $name[$locale ?? app()->getLocale()] ?? $name['en'] ?? $this->slug;
    }

    public function activityLabel(): string
    {
        return $this->label();
    }
}

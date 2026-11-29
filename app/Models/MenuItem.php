<?php

namespace App\Models;

use App\Contracts\Translatable;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class MenuItem extends Model implements Translatable
{
    use HasTranslations, LogsActivity;

    public const LOCATIONS = ['header', 'footer'];

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'new_tab' => 'boolean'];
    }

    /**
     * @param  Builder<MenuItem>  $query
     * @return Builder<MenuItem>
     */
    public function scopeIn(Builder $query, string $location): Builder
    {
        return $query->where('location', $location)->orderBy('sort_order')->orderBy('id');
    }

    public function activityLabel(): string
    {
        return (string) $this->tr('label');
    }
}

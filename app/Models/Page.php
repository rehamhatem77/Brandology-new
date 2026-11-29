<?php

namespace App\Models;

use App\Contracts\Seoable;
use App\Contracts\Translatable;
use App\Models\Concerns\HasSeo;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Page extends Model implements Seoable, Translatable
{
    use HasSeo, HasTranslations, LogsActivity;

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_system' => 'boolean'];
    }

    /** @return HasMany<PageSection, $this> */
    public function sections(): HasMany
    {
        return $this->hasMany(PageSection::class)->orderBy('sort_order')->orderBy('id');
    }

    /** Address on the public site, without the language prefix. */
    public function path(): string
    {
        if (! $this->is_system) {
            return '/p/'.$this->slug;
        }

        return $this->slug === 'home' ? '/' : '/'.$this->slug;
    }

    public function activityLabel(): string
    {
        return (string) ($this->tr('title') ?: '#'.$this->getKey());
    }
}

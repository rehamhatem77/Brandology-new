<?php

namespace App\Models;

use App\Contracts\Seoable;
use App\Contracts\Translatable;
use App\Models\Concerns\HasSeo;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Service extends Model implements Seoable, Translatable
{
    use HasSeo, HasTranslations, LogsActivity;

    public const ICONS = ['social', 'web', 'identity', 'print', 'signs', 'photo'];

    public const COLORS = ['blue', 'orange', 'signal', 'green', 'yellow', 'grey'];

    public const CARD_STYLES = ['orange', 'yellow', 'black'];

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsTo<Media, $this> */
    public function image(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'image_id');
    }

    /** @return HasMany<Faq, $this> */
    public function faqs(): HasMany
    {
        return $this->hasMany(Faq::class)->orderBy('sort_order');
    }

    /** @return BelongsToMany<Project, $this> */
    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class);
    }

    public function activityLabel(): string
    {
        return (string) ($this->tr('title') ?: '#'.$this->getKey());
    }
}

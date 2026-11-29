<?php

namespace App\Models;

use App\Contracts\Seoable;
use App\Contracts\Translatable;
use App\Models\Concerns\HasSeo;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Project extends Model implements Seoable, Translatable
{
    use HasSeo, HasTranslations, LogsActivity;

    protected $guarded = ['id'];

    /**
     * @param  Builder<Project>  $query
     * @return Builder<Project>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published')->orderBy('sort_order')->orderBy('id');
    }

    /** @return BelongsTo<Client, $this> */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** @return BelongsTo<Media, $this> */
    public function image(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'image_id');
    }

    /** @return BelongsTo<Media, $this> */
    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_id');
    }

    /** @return BelongsToMany<Service, $this> */
    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class)->withPivot('sort_order')->orderByPivot('sort_order');
    }

    /** @return BelongsToMany<Media, $this> */
    public function gallery(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'media_project')->withPivot('sort_order')->orderByPivot('sort_order');
    }

    public function activityLabel(): string
    {
        return (string) ($this->tr('title') ?: '#'.$this->getKey());
    }
}

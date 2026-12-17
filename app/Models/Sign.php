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

/**
 * @property list<string>|null $sizes
 */
class Sign extends Model implements Seoable, Translatable
{
    use HasSeo, HasTranslations, LogsActivity;

    /** Built-in ISO 7010 drawings (resources/js/Data/signs.ts). Other signs use an uploaded picture. */
    public const SYMBOLS = [
        'excl', 'bolt', 'flame', 'toxic', 'smoke', 'phone', 'helmet', 'goggles', 'vest', 'exit', 'muster',
        'firstaid', 'ext', 'hose', 'alarm', 'walk', 'male', 'female', 'car', 'truck', 'forklift', 'cone',
        'arrow', 'exit-r', 'stop', 'parkp', 'speed', 'wc', 'building', 'hat', 'kitchen', 'drop', 'wave',
        'hands', 'mask', 'distance', 'feet', 'home', 'cig', 'camera', 'lock', 'shield', 'paw', 'gear',
        'crush', 'estop', 'info', 'rows', 'stand', 'frame', 'bracket', 'pencil', 'braille', 'tag', 'heart',
        'aed', 'eye', 'book', 'spill', 'barrel', 'cylinder', 'burst', 'check', 'xmark', 'magnifier', 'clock',
        'hand', 'glove', 'boot', 'ear', 'thermo', 'step', 'falling', 'box', 'rack',
    ];

    protected $guarded = ['id'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'sizes' => 'array'];
    }

    /** @return BelongsTo<Category, $this> */
    public function type(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'type_id');
    }

    /** @return BelongsTo<Media, $this> */
    public function image(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'image_id');
    }

    /** Extra pictures, after the main one. @return BelongsToMany<Media, $this> */
    public function gallery(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'media_sign')->withPivot('sort_order')->orderByPivot('sort_order');
    }

    /** @return BelongsToMany<Category, $this> */
    public function materials(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'material_sign')->withPivot('sort_order')->orderByPivot('sort_order');
    }

    /** @return BelongsToMany<Category, $this> */
    public function sectors(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'sector_sign')->withPivot('sort_order')->orderByPivot('sort_order');
    }

    public function activityLabel(): string
    {
        return $this->code.' '.$this->tr('name');
    }
}

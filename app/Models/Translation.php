<?php

namespace App\Models;

use App\Support\DatabaseTranslationLoader;
use Illuminate\Database\Eloquent\Model;

/** One fixed word or sentence of the site or the dashboard. */
class Translation extends Model
{
    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::saved(fn () => DatabaseTranslationLoader::flush());
        static::deleted(fn () => DatabaseTranslationLoader::flush());
    }
}

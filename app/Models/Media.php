<?php

namespace App\Models;

use App\Contracts\Translatable;
use App\Models\Concerns\HasTranslations;
use App\Models\Concerns\LogsActivity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Media extends Model implements Translatable
{
    use HasTranslations, LogsActivity;

    protected $table = 'media';

    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::deleted(function (Media $media) {
            if ($media->path) {
                Storage::disk($media->disk)->delete($media->path);
            }
        });
    }

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /** Address of the picture. Uploads are served from /storage, so they work on any domain. */
    public function url(): string
    {
        return $this->external_url ?: '/storage/'.ltrim((string) $this->path, '/');
    }

    public function activityLabel(): string
    {
        return $this->file_name;
    }
}

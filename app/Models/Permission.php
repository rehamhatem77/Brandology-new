<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Permission extends Model
{
    /** Every permission of the dashboard. Labels are translations: admin.permissions.<slug with _>. */
    public const ALL = [
        'catalog.manage',
        'blog.manage',
        'pages.manage',
        'media.manage',
        'inbox.manage',
        'appearance.manage',
        'translations.manage',
        'settings.manage',
        'users.manage',
    ];

    protected $guarded = ['id'];

    /** @return BelongsToMany<Role, $this> */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }
}

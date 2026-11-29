<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The signed-in person, as shared with every dashboard screen.
 *
 * @mixin User
 */
class AuthUserResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'phone' => $this->phone,
            'job_title' => $this->job_title,
            'locale' => $this->locale,
            'theme' => $this->theme,
            'avatar' => $this->avatarMedia?->url(),
            'avatar_media_id' => $this->avatar_media_id,
            'role' => $this->role?->label(),
            'permissions' => $this->permissionSlugs(),
        ];
    }
}

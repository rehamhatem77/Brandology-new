<?php

namespace App\Http\Requests\Admin;

use App\Models\Post;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class PostRequest extends ResourceRequest
{
    protected function extraRules(?Model $record): array
    {
        return [
            'slug' => [Rule::unique(Post::class, 'slug')->ignore($record?->getKey())],
        ];
    }
}

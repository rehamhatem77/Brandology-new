<?php

namespace App\Http\Requests\Admin;

use App\Models\Category;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class CategoryRequest extends ResourceRequest
{
    /** A slug is unique within its own list. */
    protected function extraRules(?Model $record): array
    {
        $type = $record?->getAttribute('type') ?? $this->query('type', Category::TYPES[0]);

        return [
            'slug' => [Rule::unique(Category::class, 'slug')->where('type', $type)->ignore($record?->getKey())],
        ];
    }
}

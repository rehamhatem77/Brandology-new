<?php

namespace App\Http\Requests\Admin;

use App\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class ProjectRequest extends ResourceRequest
{
    protected function extraRules(?Model $record): array
    {
        return [
            'slug' => [Rule::unique(Project::class, 'slug')->ignore($record?->getKey())],
        ];
    }
}

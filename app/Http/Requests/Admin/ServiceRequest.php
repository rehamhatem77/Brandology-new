<?php

namespace App\Http\Requests\Admin;

use App\Models\Service;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class ServiceRequest extends ResourceRequest
{
    protected function extraRules(?Model $record): array
    {
        return [
            'slug' => [Rule::unique(Service::class, 'slug')->ignore($record?->getKey())],
        ];
    }
}

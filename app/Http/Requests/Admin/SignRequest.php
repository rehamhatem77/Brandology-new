<?php

namespace App\Http\Requests\Admin;

use App\Models\Sign;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class SignRequest extends ResourceRequest
{
    protected function extraRules(?Model $record): array
    {
        return [
            'code' => [Rule::unique(Sign::class, 'code')->ignore($record?->getKey())],
        ];
    }
}

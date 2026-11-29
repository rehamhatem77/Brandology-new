<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'alt' => ['required', 'array'],
            'alt.en' => ['nullable', 'string', 'max:255'],
            'alt.ar' => ['nullable', 'string', 'max:255'],
        ];
    }
}

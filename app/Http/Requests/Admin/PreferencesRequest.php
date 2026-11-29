<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PreferencesRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'locale' => ['sometimes', 'required', Rule::in(config('site.locales'))],
            'theme' => ['sometimes', 'required', Rule::in(['light', 'dark', 'system'])],
        ];
    }
}

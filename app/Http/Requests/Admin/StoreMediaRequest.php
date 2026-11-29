<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'files' => ['required_without:url', 'array', 'max:10'],
            // SVG is refused on purpose: it can carry scripts.
            'files.*' => ['file', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
            'url' => ['nullable', 'url:https', 'max:500'],
        ];
    }
}

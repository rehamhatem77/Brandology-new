<?php

namespace App\Http\Requests\Admin;

use App\Support\SectionTypes;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSectionRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return ['type' => ['required', Rule::in(array_keys(SectionTypes::all()))]];
    }
}

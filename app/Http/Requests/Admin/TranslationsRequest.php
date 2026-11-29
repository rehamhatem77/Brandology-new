<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class TranslationsRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'rows' => ['required', 'array', 'max:100'],
            'rows.*.group' => ['required', 'string', 'max:50'],
            'rows.*.key' => ['required', 'string', 'max:191'],
            'rows.*.values' => ['required', 'array'],
            'rows.*.values.*' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** Some lines end with a space on purpose, so values are taken exactly as typed. */
    protected function prepareForValidation(): void
    {
        $raw = json_decode((string) $this->getContent(), true);

        if (is_array($raw) && isset($raw['rows'])) {
            $this->merge(['rows' => $raw['rows']]);
        }
    }
}

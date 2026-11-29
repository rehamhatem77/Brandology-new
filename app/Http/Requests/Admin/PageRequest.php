<?php

namespace App\Http\Requests\Admin;

use App\Models\Page;
use App\Support\Field;
use App\Support\FieldRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PageRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $page = $this->route('page');
        $page = $page instanceof Page ? $page : null;

        $rules = FieldRules::rules([Field::text('title', extra: ['required' => true])]) + FieldRules::seo();

        if (! $page?->is_system) {
            $rules['slug'] = ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique(Page::class, 'slug')->ignore($page?->id)];
        }

        if ($page) {
            $rules['status'] = ['required', Rule::in(['published', 'draft'])];
        }

        return $rules;
    }
}

<?php

namespace App\Http\Requests\Admin;

use App\Models\Page;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderSectionsRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $page = $this->route('page');
        abort_unless($page instanceof Page, 404);

        return [
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'distinct', Rule::exists('page_sections', 'id')->where('page_id', $page->id)],
        ];
    }
}

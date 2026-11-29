<?php

namespace App\Http\Requests\Admin;

use App\Models\PageSection;
use App\Support\FieldRules;
use App\Support\SectionTypes;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SectionRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $section = $this->route('section');
        abort_unless($section instanceof PageSection, 404);

        $definition = SectionTypes::find($section->type) ?? ['content' => [], 'settings' => []];
        $content = array_map(fn (array $f) => $f + ['translatable' => true], $definition['content']);

        return ['is_active' => ['required', 'boolean']]
            + FieldRules::rules($definition['settings'])
            + FieldRules::rules($content);
    }

    /** Spaces at the edges of headline parts are meaningful, so this request keeps them. */
    protected function prepareForValidation(): void
    {
        $raw = json_decode((string) $this->getContent(), true);

        if (is_array($raw) && isset($raw['translations'])) {
            $this->merge(['translations' => $raw['translations']]);
        }
    }
}

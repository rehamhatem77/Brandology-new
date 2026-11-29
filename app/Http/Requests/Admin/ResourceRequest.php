<?php

namespace App\Http\Requests\Admin;

use App\Http\Controllers\Admin\ResourceController;
use App\Support\FieldRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates a dashboard form. The base rules come from the controller's field descriptions;
 * each record adds what only it needs (unique addresses, protections).
 */
class ResourceRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $controller = $this->controller();
        $record = $controller->record($this);

        $rules = FieldRules::rules($controller->fields($record));

        if ($controller->hasSeo()) {
            $rules += FieldRules::seo();
        }

        foreach ($this->extraRules($record) as $key => $extra) {
            $rules[$key] = [...($rules[$key] ?? []), ...$extra];
        }

        return $rules;
    }

    /** @return array<string, string> readable names for error messages */
    public function attributes(): array
    {
        $out = [];

        foreach ($this->controller()->fields() as $field) {
            $label = __('admin.fields.'.($field['label'] ?? $field['name']));
            $out[$field['name']] = $label;

            foreach (config('site.locales') as $locale) {
                $out["translations.{$locale}.{$field['name']}"] = $label.' ('.__('admin.languages.'.$locale).')';
            }
        }

        return $out;
    }

    /** @return array<string, array<int, mixed>> */
    protected function extraRules(?Model $record): array
    {
        return [];
    }

    private function controller(): ResourceController
    {
        $controller = $this->route()?->getController();
        abort_unless($controller instanceof ResourceController, 500);

        return $controller;
    }
}

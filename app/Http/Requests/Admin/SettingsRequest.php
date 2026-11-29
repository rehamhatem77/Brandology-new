<?php

namespace App\Http\Requests\Admin;

use App\Support\FieldRules;
use App\Support\SettingsSchema;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission(SettingsSchema::permission((string) $this->route('group')));
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $fields = SettingsSchema::group((string) $this->route('group'));
        abort_if($fields === null, 404);

        return FieldRules::rules($fields);
    }
}

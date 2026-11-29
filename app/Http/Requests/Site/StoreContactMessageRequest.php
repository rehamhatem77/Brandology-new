<?php

namespace App\Http\Requests\Site;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreContactMessageRequest extends FormRequest
{
    /** Extra choices of the "service" list that are not services. */
    public const TOPICS = ['site_survey', 'multiple'];

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'company' => ['nullable', 'string', 'max:160'],
            'email' => ['required', 'string', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'topic' => ['nullable', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:5000'],
            // Hidden field people never fill in; robots do.
            'website' => ['prohibited'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'name.required' => __('contact.errName'),
            'email.required' => __('contact.errEmail'),
            'email.email' => __('contact.errEmail'),
            'message.required' => __('contact.errMsg'),
        ];
    }
}

<?php

namespace App\Http\Requests\Site;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreQuoteRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'company' => ['nullable', 'string', 'max:160'],
            'email' => ['required', 'string', 'email', 'max:190'],
            'phone' => ['required', 'string', 'max:40', 'regex:/^(?=(?:\D*\d){8})[\d\s()+.\-]+$/'],
            'location' => ['nullable', 'string', 'max:190'],
            'needed_by' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
            'wants_installation' => ['boolean'],
            'wants_survey' => ['boolean'],
            // A request needs either listed items or a description.
            'message' => ['nullable', 'required_without:items', 'string', 'max:5000'],
            'items' => ['nullable', 'array', 'max:100'],
            'items.*.kind' => ['required', 'in:service,sign'],
            'items.*.id' => ['required', 'string', 'max:100'],
            'items.*.size' => ['nullable', 'string', 'max:50'],
            'items.*.material' => ['nullable', 'string', 'max:100'],
            'items.*.qty' => ['nullable', 'integer', 'min:1', 'max:9999'],
            'website' => ['prohibited'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'name.required' => __('quote.errName'),
            'email.required' => __('quote.errEmail'),
            'email.email' => __('quote.errEmail'),
            'phone.required' => __('quote.errPhone'),
            'phone.regex' => __('quote.errPhone'),
            'message.required_without' => __('quote.errEmpty'),
        ];
    }
}

<?php

namespace App\Http\Requests\Admin;

use App\Models\ContactMessage;
use App\Models\Quote;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Follow-up of a message or quote request: status, owner and private notes. */
class UpdateInboxRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $statuses = $this->routeIs('admin.quotes.*') ? Quote::STATUSES : ContactMessage::STATUSES;

        return [
            'status' => ['required', Rule::in($statuses)],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}

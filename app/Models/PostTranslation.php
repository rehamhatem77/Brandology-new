<?php

namespace App\Models;

/** One language of a Post. */
class PostTranslation extends TranslationModel
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'body' => 'array',
        ];
    }
}

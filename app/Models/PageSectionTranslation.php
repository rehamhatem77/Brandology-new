<?php

namespace App\Models;

/** One language of a PageSection. */
class PageSectionTranslation extends TranslationModel
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'content' => 'array',
        ];
    }
}

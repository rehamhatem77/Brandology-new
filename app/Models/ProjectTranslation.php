<?php

namespace App\Models;

/** One language of a Project. */
class ProjectTranslation extends TranslationModel
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'facts' => 'array',
            'story' => 'array',
            'results' => 'array',
        ];
    }
}

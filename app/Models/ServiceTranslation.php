<?php

namespace App\Models;

/** One language of a Service. */
class ServiceTranslation extends TranslationModel
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'features' => 'array',
            'deliverables' => 'array',
        ];
    }
}

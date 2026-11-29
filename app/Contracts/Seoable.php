<?php

namespace App\Contracts;

/** A record with search-engine fields per language (see HasSeo). */
interface Seoable
{
    /** @return array<string, array<string, mixed>> */
    public function seoValues(): array;

    /** @param  array<string, array<string, mixed>>  $byLocale */
    public function syncSeo(array $byLocale): void;
}

<?php

namespace App\Contracts;

/** A record whose wording is stored per language (see HasTranslations). */
interface Translatable
{
    /**
     * @param  list<string>  $fields
     * @return array<string, array<string, mixed>>
     */
    public function translationValues(array $fields): array;

    /** @param  array<string, array<string, mixed>>  $byLocale */
    public function syncTranslations(array $byLocale): void;
}

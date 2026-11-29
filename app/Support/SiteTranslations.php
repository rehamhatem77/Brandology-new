<?php

namespace App\Support;

use Illuminate\Support\Facades\Lang;

/** The fixed wording the screens need, read from the database and keyed by group. */
class SiteTranslations
{
    /**
     * @param  array<array-key, mixed>  $groups
     * @return array<string, mixed>
     */
    public static function groups(array $groups, ?string $locale = null): array
    {
        $locale ??= app()->getLocale();
        $fallback = (string) config('site.fallback', 'en');

        $out = [];

        foreach (array_filter($groups, is_string(...)) as $group) {
            $base = Lang::get($group, [], $fallback);
            $own = $locale === $fallback ? [] : Lang::get($group, [], $locale);

            // Missing lines fall back to the default language one by one.
            $out[$group] = array_replace_recursive(
                is_array($base) ? $base : [],
                is_array($own) ? $own : [],
            );
        }

        return $out;
    }
}

<?php

namespace App\Models\Concerns;

use App\Models\SeoMeta;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/**
 * Records that carry their own search-engine fields in every language.
 *
 * @mixin Model
 */
trait HasSeo
{
    public static function bootHasSeo(): void
    {
        static::deleting(fn (self $model) => $model->seo()->delete());
    }

    /** @return MorphMany<SeoMeta, $this> */
    public function seo(): MorphMany
    {
        return $this->morphMany(SeoMeta::class, 'seoable');
    }

    /** @return array<string, array<string, mixed>> */
    public function seoValues(): array
    {
        $out = [];

        foreach (config('site.locales') as $locale) {
            $row = $this->seo->firstWhere('locale', $locale);

            foreach (SeoMeta::FIELDS as $field) {
                $out[$locale][$field] = $row?->getAttribute($field) ?? ($field === 'no_index' ? false : null);
            }
        }

        return $out;
    }

    /** @param  array<string, array<string, mixed>>  $byLocale */
    public function syncSeo(array $byLocale): void
    {
        foreach (config('site.locales') as $locale) {
            if (! array_key_exists($locale, $byLocale)) {
                continue;
            }

            $values = array_intersect_key($byLocale[$locale], array_flip(SeoMeta::FIELDS));
            $values['no_index'] = (bool) ($values['no_index'] ?? false);

            if (array_filter($values) === []) {
                $this->seo()->where('locale', $locale)->delete();

                continue;
            }

            $this->seo()->updateOrCreate(['locale' => $locale], $values);
        }

        $this->unsetRelation('seo');
    }
}

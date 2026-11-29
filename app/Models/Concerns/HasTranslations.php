<?php

namespace App\Models\Concerns;

use App\Models\TranslationModel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Records whose wording lives in a "<name>_translations" table, one row per language.
 * The translation class is the model name followed by "Translation".
 *
 * @mixin Model
 */
trait HasTranslations
{
    public function initializeHasTranslations(): void
    {
        $this->with[] = 'translations';
    }

    /** @return class-string<TranslationModel> */
    public static function translationModel(): string
    {
        /** @var class-string<TranslationModel> */
        return static::class.'Translation';
    }

    /** @return HasMany<TranslationModel, $this> */
    public function translations(): HasMany
    {
        return $this->hasMany(static::translationModel());
    }

    /** A field in the wanted language, falling back to the default language when it is empty. */
    public function tr(string $field, ?string $locale = null, mixed $default = ''): mixed
    {
        $locale ??= app()->getLocale();

        foreach (array_unique([$locale, config('site.fallback', 'en')]) as $code) {
            $value = $this->translations->firstWhere('locale', $code)?->getAttribute($field);

            if ($value !== null && $value !== '' && $value !== []) {
                return $value;
            }
        }

        return $default;
    }

    /**
     * Every language of the given fields, shaped for the dashboard forms.
     *
     * @param  list<string>  $fields
     * @return array<string, array<string, mixed>>
     */
    public function translationValues(array $fields): array
    {
        $out = [];

        foreach (config('site.locales') as $locale) {
            $row = $this->translations->firstWhere('locale', $locale);

            foreach ($fields as $field) {
                $out[$locale][$field] = $row?->getAttribute($field);
            }
        }

        return $out;
    }

    /**
     * Saves wording sent as [locale => [field => value]]. A language with nothing in it is removed.
     *
     * @param  array<string, array<string, mixed>>  $byLocale
     */
    public function syncTranslations(array $byLocale): void
    {
        foreach (config('site.locales') as $locale) {
            if (! array_key_exists($locale, $byLocale)) {
                continue;
            }

            $values = $byLocale[$locale];
            $filled = array_filter($values, fn ($value) => $value !== null && $value !== '' && $value !== []);

            if ($filled === []) {
                $this->translations()->where('locale', $locale)->delete();

                continue;
            }

            $this->translations()->updateOrCreate(['locale' => $locale], $values);
        }

        $this->unsetRelation('translations');
    }
}

<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Database\QueryException;

/** Site settings stored in the database, read once per request. */
class Settings
{
    /** @return array<string, mixed> */
    public static function all(): array
    {
        if (! app()->bound('site.settings')) {
            try {
                $values = Setting::query()->get()->mapWithKeys(fn (Setting $s) => [$s->key => $s->value])->all();
            } catch (QueryException) {
                return [];
            }

            app()->instance('site.settings', $values);
        }

        return app('site.settings');
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $value = self::all()[$key] ?? null;

        return $value === null || $value === '' ? $default : $value;
    }

    /** A setting that has one value per language. */
    public static function localized(string $key, ?string $locale = null): string
    {
        $value = self::all()[$key] ?? null;

        if (! is_array($value)) {
            return (string) $value;
        }

        $locale ??= app()->getLocale();

        return (string) (($value[$locale] ?? null) ?: ($value[config('site.fallback', 'en')] ?? ''));
    }

    public static function set(string $key, mixed $value): void
    {
        Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
    }

    public static function flush(): void
    {
        app()->forgetInstance('site.settings');
    }
}

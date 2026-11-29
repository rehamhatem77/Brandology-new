<?php

namespace App\Support;

use App\Models\SeoMeta;
use Illuminate\Validation\Rule;

/** Validation rules (and tidy-up) generated from form field descriptions. */
class FieldRules
{
    /** Links may point inside the site, to the web, to an address book or a phone: never to a script. */
    public const LINK = 'regex:/^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i';

    public const BLOCK_KINDS = ['p', 'h', 'ul'];

    /**
     * @param  array<array-key, array<string, mixed>>  $fields
     * @return array<string, array<int, mixed>>
     */
    public static function rules(array $fields, string $prefix = ''): array
    {
        $rules = [];
        $default = (string) config('site.fallback', 'en');

        foreach ($fields as $field) {
            if (! empty($field['translatable'])) {
                $rules[$prefix.'translations'] = ['required', 'array'];

                foreach (config('site.locales') as $locale) {
                    // Only the default language has to be filled in; others fall back to it.
                    $rules += self::one($field, "{$prefix}translations.{$locale}.{$field['name']}", $locale === $default);
                }

                continue;
            }

            $rules += self::one($field, $prefix.$field['name'], true);
        }

        return $rules;
    }

    /** @return array<string, array<int, mixed>> */
    public static function seo(): array
    {
        $rules = ['seo' => ['sometimes', 'array']];

        foreach (config('site.locales') as $locale) {
            foreach (SeoMeta::FIELDS as $field) {
                $rules["seo.{$locale}.{$field}"] = match ($field) {
                    'no_index' => ['nullable', 'boolean'],
                    'og_image_id' => ['nullable', 'integer', 'exists:media,id'],
                    'canonical_url' => ['nullable', 'url:http,https', 'max:500'],
                    'meta_title', 'og_title' => ['nullable', 'string', 'max:255'],
                    default => ['nullable', 'string', 'max:500'],
                };
            }
        }

        return $rules;
    }

    /**
     * Drops the empty rows people leave in lists, repeaters and article blocks.
     *
     * @param  array<string, mixed>  $field
     */
    public static function clean(array $field, mixed $value): mixed
    {
        if (in_array($field['type'], ['list', 'gallery', 'multiselect'], true)) {
            return array_values(array_filter((array) $value, fn ($v) => $v !== null && $v !== ''));
        }

        if ($field['type'] === 'repeater') {
            $rows = [];

            foreach ((array) $value as $row) {
                $clean = [];

                foreach ($field['fields'] as $sub) {
                    $clean[$sub['name']] = self::clean($sub, $row[$sub['name']] ?? null);
                }

                if (array_filter($clean, fn ($v) => $v !== null && $v !== '' && $v !== []) !== []) {
                    $rows[] = $clean;
                }
            }

            return $rows;
        }

        if ($field['type'] === 'blocks') {
            $blocks = [];

            foreach ((array) $value as $block) {
                $kind = $block[0] ?? 'p';
                $content = $block[1] ?? null;
                $content = $kind === 'ul'
                    ? array_values(array_filter((array) $content, fn ($v) => $v !== null && trim((string) $v) !== ''))
                    : $content;

                if ($content !== null && $content !== '' && $content !== []) {
                    $blocks[] = [$kind, $content];
                }
            }

            return $blocks;
        }

        return $value;
    }

    /**
     * @param  array<string, mixed>  $field
     * @return array<string, array<int, mixed>>
     */
    private static function one(array $field, string $key, bool $mustFill): array
    {
        $required = ! empty($field['required']) && $mustFill;
        $presence = $required ? 'required' : 'nullable';
        $values = array_column($field['options'] ?? [], 'value');
        $nested = [];

        $rules = match ($field['type']) {
            'textarea' => ['string', 'max:5000'],
            'slug' => ['string', 'max:100', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'email' => ['string', 'email', 'max:255'],
            'link' => ['string', 'max:500', self::LINK],
            'password' => ['string', 'min:8', 'max:255'],
            'number' => ['integer', 'min:0', 'max:65000'],
            'date' => ['date_format:Y-m-d'],
            'color' => ['string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'toggle' => ['boolean'],
            'select' => [Rule::in($values)],
            'media' => ['integer', 'exists:media,id'],
            'list', 'gallery', 'multiselect', 'repeater', 'blocks' => ['array', 'max:200'],
            default => ['string', 'max:255'],
        };

        if ($field['type'] === 'list') {
            $nested["{$key}.*"] = ['nullable', 'string', 'max:1000'];
        } elseif ($field['type'] === 'gallery') {
            $nested["{$key}.*"] = ['integer', 'exists:media,id'];
        } elseif ($field['type'] === 'multiselect') {
            $nested["{$key}.*"] = [Rule::in($values)];
        } elseif ($field['type'] === 'blocks') {
            $nested["{$key}.*.0"] = ['required', Rule::in(self::BLOCK_KINDS)];
            $nested["{$key}.*.1"] = ['nullable'];
        } elseif ($field['type'] === 'repeater') {
            foreach ($field['fields'] as $sub) {
                $nested += self::one($sub, "{$key}.*.{$sub['name']}", false);
            }
        }

        return [$key => [$presence, ...$rules]] + $nested;
    }
}

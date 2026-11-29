<?php

namespace App\Support;

/**
 * Describes one input of a dashboard form. The same description draws the input in React
 * (resources/js/components/admin/fields.tsx) and builds its validation rules (FieldRules).
 *
 * Types: text, textarea, slug, email, link, password, number, date, color, toggle,
 * select, multiselect, media, gallery, list, repeater, blocks.
 */
class Field
{
    /**
     * @param  array<string, mixed>  $extra  required, translatable, options, fields, help, wide, label, default
     * @return array<string, mixed>
     */
    public static function make(string $name, string $type = 'text', array $extra = []): array
    {
        return ['name' => $name, 'type' => $type] + $extra;
    }

    /**
     * Wording: one value per language.
     *
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    public static function text(string $name, string $type = 'text', array $extra = []): array
    {
        return self::make($name, $type, $extra + ['translatable' => true]);
    }

    /**
     * Turns [value => label] into the option list the form expects.
     *
     * @param  iterable<int|string, string>  $options
     * @return list<array{value: int|string, label: string}>
     */
    public static function options(iterable $options): array
    {
        $out = [];

        foreach ($options as $value => $label) {
            $out[] = ['value' => $value, 'label' => $label];
        }

        return $out;
    }

    /**
     * Options whose labels are translations: admin.options.<value>.
     *
     * @param  list<string>  $values
     * @return list<array{value: string, label: string}>
     */
    public static function choices(array $values): array
    {
        return array_map(fn (string $v) => ['value' => $v, 'label' => __('admin.options.'.$v)], $values);
    }
}

<?php

namespace App\Support;

use App\Support\Field as F;

/** The settings screens: which fields each tab holds. Stored as "<group>.<name>". */
class SettingsSchema
{
    public const GROUPS = ['general', 'contact', 'social', 'seo', 'languages', 'appearance'];

    public static function permission(string $group): string
    {
        return $group === 'appearance' ? 'appearance.manage' : 'settings.manage';
    }

    /** @return list<array<string, mixed>>|null */
    public static function group(string $group): ?array
    {
        $color = fn (string $name) => F::make($name, 'color', ['required' => true]);

        return match ($group) {
            'general' => [
                F::text('site_name', extra: ['required' => true]),
                F::text('tagline', 'textarea'),
                F::text('copyright'),
                F::text('established'),
                F::make('logo', 'media', ['help' => 'logo']),
            ],
            'contact' => [
                F::make('phone'),
                F::make('whatsapp', 'text', ['help' => 'whatsapp']),
                F::make('email', 'email'),
                F::text('address'),
                F::text('hours'),
                F::text('hours_long'),
            ],
            'social' => [
                F::make('facebook', 'link'),
                F::make('instagram', 'link'),
                F::make('linkedin', 'link'),
            ],
            'seo' => [
                F::text('title_suffix', extra: ['required' => true]),
                F::text('description', 'textarea'),
                F::text('keywords', 'textarea'),
                F::make('og_image', 'media'),
                F::make('allow_indexing', 'toggle'),
            ],
            // Names are "<code>_<column>" of the languages table. English is always on.
            'languages' => [
                F::make('en_native_name', 'text', ['required' => true]),
                F::make('ar_native_name', 'text', ['required' => true]),
                F::make('ar_is_active', 'toggle', ['wide' => true]),
            ],
            'appearance' => [
                F::make('default_theme', 'select', ['required' => true, 'options' => F::choices(['light', 'dark', 'system'])]),
                F::make('allow_toggle', 'toggle'),
                $color('color_orange'), $color('color_yellow'), $color('color_black'),
                $color('light_surface'), $color('light_surface2'), $color('light_text'), $color('light_muted'), $color('light_line'),
                $color('dark_surface'), $color('dark_surface2'), $color('dark_text'), $color('dark_muted'), $color('dark_line'),
            ],
            default => null,
        };
    }
}

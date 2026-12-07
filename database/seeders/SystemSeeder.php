<?php

namespace Database\Seeders;

use App\Models\Language;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Setting;
use App\Models\Translation;
use App\Models\User;
use App\Support\DatabaseTranslationLoader;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * What the application needs to run: languages, fixed wording, settings, roles and the first administrator.
 * Safe to run again: it only adds what is missing and never overwrites dashboard edits.
 */
class SystemSeeder extends Seeder
{
    /** Wording groups, and the keys (or whole branches) that now live in their own tables. */
    private const GROUPS = [
        'nav' => [],
        'common' => ['categories', 'process'],
        'footer' => ['tagline', 'city', 'hours', 'copyright', 'est'],
        'ui' => [],
        'services' => ['page', 'items'],
        'projects' => ['page', 'caseStudy', 'items'],
        'signs' => [
            'page.crumb', 'page.h1a', 'page.h1b', 'page.lead', 'page.eyebrow', 'page.customEyebrow', 'page.customTitle',
            'page.customLead', 'page.customBtn', 'page.madeIn', 'types', 'materials', 'sectors', 'items',
        ],
        'clients' => ['page', 'groups'],
        'blog' => ['page.crumb', 'page.h1a', 'page.h1b', 'page.lead', 'page.eyebrow', 'categories', 'posts'],
        'contact' => ['crumb', 'h1a', 'h1b', 'lead', 'eyebrow', 'hello', 'hoursVal', 'serviceOpts'],
        'quote' => ['crumb', 'h1a', 'h1b', 'lead', 'eyebrow', 'how', 'steps'],
        'admin' => [],
        'validation' => [],
        'auth' => [],
        'passwords' => [],
    ];

    public function run(): void
    {
        $this->languages();
        $this->translations();
        $this->settings();
        $this->roles();
        $this->administrator();
    }

    private function languages(): void
    {
        $languages = [
            ['code' => 'en', 'name' => 'English', 'native_name' => 'English', 'direction' => 'ltr', 'is_default' => true, 'sort_order' => 1],
            ['code' => 'ar', 'name' => 'Arabic', 'native_name' => 'العربية', 'direction' => 'rtl', 'is_default' => false, 'sort_order' => 2],
        ];

        foreach ($languages as $language) {
            Language::query()->firstOrCreate(['code' => $language['code']], $language);
        }
    }

    private function translations(): void
    {
        $now = now();

        foreach (config('site.locales') as $locale) {
            $rows = [];

            foreach (self::GROUPS as $group => $skip) {
                $file = database_path("seeders/content/{$locale}/{$group}.php");

                if (! is_file($file)) {
                    continue;
                }

                $lines = require $file;
                Arr::forget($lines, $skip);

                foreach (Arr::dot($lines) as $key => $value) {
                    if (is_string($value)) {
                        $rows[] = ['locale' => $locale, 'group' => $group, 'key' => $key, 'value' => $value, 'created_at' => $now, 'updated_at' => $now];
                    }
                }
            }

            foreach (array_chunk($rows, 100) as $chunk) {
                Translation::query()->insertOrIgnore($chunk);
            }
        }

        DatabaseTranslationLoader::flush();
    }

    private function settings(): void
    {
        $both = fn (string $file, string $key) => [
            'en' => data_get(require database_path("seeders/content/en/{$file}.php"), $key),
            'ar' => data_get(require database_path("seeders/content/ar/{$file}.php"), $key),
        ];

        $settings = [
            'general.site_name' => ['en' => 'Brandology', 'ar' => 'براندولوجي'],
            'general.tagline' => $both('footer', 'tagline'),
            'general.copyright' => $both('footer', 'copyright'),
            'general.established' => $both('footer', 'est'),
            'general.logo' => null,
            'contact.phone' => '+20 100 166 4420',
            'contact.whatsapp' => '201001664420',
            'contact.email' => 'info@brandologyadv.com',
            'contact.address' => $both('footer', 'city'),
            'contact.hours' => $both('footer', 'hours'),
            'contact.hours_long' => $both('contact', 'hoursVal'),
            'social.facebook' => 'https://www.facebook.com/brandologyadv',
            'social.instagram' => 'https://www.instagram.com/brandologyadv',
            'social.linkedin' => 'https://www.linkedin.com/company/brandology-advertising-agency',
            'appearance.default_theme' => 'light',
            'appearance.allow_toggle' => true,
            'appearance.color_orange' => '#f99d1b',
            'appearance.color_yellow' => '#fdca0f',
            'appearance.color_black' => '#16171c',
            'appearance.light_surface' => '#ffffff',
            'appearance.light_surface2' => '#f5f5f3',
            'appearance.light_text' => '#16171c',
            'appearance.light_muted' => '#5f6066',
            'appearance.light_line' => '#e6e6e6',
            'appearance.dark_surface' => '#1f2028',
            'appearance.dark_surface2' => '#262731',
            'appearance.dark_text' => '#f4f4f2',
            'appearance.dark_muted' => '#a6a7ae',
            'appearance.dark_line' => '#3a3b46',
            'seo.title_suffix' => ['en' => 'Brandology', 'ar' => 'براندولوجي'],
            'seo.description' => $both('footer', 'tagline'),
            'seo.keywords' => [
                'en' => 'advertising agency Egypt, branding agency Cairo, digital marketing, printing company, packaging, safety signs, ISO 7010, web design',
                'ar' => 'وكالة دعاية وإعلان, هوية تجارية, تسويق إلكتروني, شركة طباعة, تغليف, لافتات السلامة, تصميم مواقع',
            ],
            'seo.og_image' => null,
            'seo.allow_indexing' => true,
        ];

        foreach ($settings as $key => $value) {
            Setting::query()->firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }

    private function roles(): void
    {
        foreach (Permission::ALL as $slug) {
            Permission::query()->firstOrCreate(['slug' => $slug]);
        }

        $roles = [
            Role::SUPER_ADMIN => [
                ['en' => 'Super administrator', 'ar' => 'مدير النظام'],
                ['en' => 'Full access to everything.', 'ar' => 'صلاحية كاملة على كل شيء.'],
                Permission::ALL,
            ],
            'editor' => [
                ['en' => 'Editor', 'ar' => 'محرر'],
                ['en' => 'Manages the content of the site.', 'ar' => 'يدير محتوى الموقع.'],
                ['catalog.manage', 'blog.manage', 'pages.manage', 'media.manage', 'translations.manage'],
            ],
            'sales' => [
                ['en' => 'Sales', 'ar' => 'المبيعات'],
                ['en' => 'Handles messages and quote requests.', 'ar' => 'يتابع الرسائل وطلبات عروض الأسعار.'],
                ['inbox.manage'],
            ],
        ];

        foreach ($roles as $slug => [$name, $description, $permissions]) {
            $role = Role::query()->firstOrCreate(['slug' => $slug], ['name' => $name, 'description' => $description, 'is_system' => true]);

            if ($role->wasRecentlyCreated) {
                $role->permissions()->sync(Permission::query()->whereIn('slug', $permissions)->pluck('id'));
            }
        }
    }

    /** Created once, from ADMIN_EMAIL / ADMIN_PASSWORD in .env. */
    private function administrator(): void
    {
        $superAdmin = Role::query()->where('slug', Role::SUPER_ADMIN)->firstOrFail();

        if (User::query()->where('role_id', $superAdmin->id)->exists()) {
            return;
        }

        $email = Str::lower((string) config('site.admin.email'));
        $password = (string) config('site.admin.password');

        if ($email === '' || $password === '') {
            $this->command?->warn('No administrator created: set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run "php artisan db:seed" again.');

            return;
        }

        $user = User::query()->firstOrNew(['email' => $email]);

        if (! $user->exists) {
            $user->name = (string) config('site.admin.name');
            $user->password = $password;
        }

        $user->forceFill(['role_id' => $superAdmin->id, 'email_verified_at' => now(), 'is_active' => true])->save();
    }
}

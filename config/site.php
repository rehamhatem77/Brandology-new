<?php

return [
    /*
    | Languages of the public site. English lives at /, Arabic at /ar. Names, direction and
    | whether Arabic is switched on are in the "languages" table (dashboard > Settings).
    */
    'locales' => ['en', 'ar'],

    'fallback' => 'en',

    /*
    | Groups of fixed wording (table "translations") sent to every public page.
    */
    'translation_groups' => ['nav', 'common', 'footer', 'ui', 'services', 'projects', 'signs', 'clients', 'blog', 'contact', 'quote'],

    /*
    | First address segment of the screens that follow the signed-in person's language
    | instead of the /ar prefix.
    */
    'app_segments' => ['dashboard', 'admin', 'settings', 'preferences', 'login', 'logout', 'forgot-password', 'reset-password'],

    /*
    | The first administrator, created by the seeder.
    */
    'admin' => [
        'name' => env('ADMIN_NAME', 'Administrator'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
];

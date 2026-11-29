<?php

/*
 * The parts of the starting content that are the same in every language:
 * order, pictures (stock photo ids from Pexels, replace them in the dashboard) and links between records.
 * The wording is in database/seeders/content/{en,ar}.
 */
return [
    'photos' => [
        'teamMeeting' => 39190472,
        'swatchMeeting' => 39190497,
        'teamTable' => 39190543,
        'studioDesk' => 39190485,
        'pressClose' => 6620992,
        'pressMan' => 6621000,
        'oldPress' => 4880048,
        'designerIMac' => 13451104,
        'tablet' => 9414025,
        'swatchHands' => 6322367,
        'pantoneFan' => 27668992,
        'planner' => 811572,
        'signHighVoltage' => 18241245,
        'exitHall' => 29398063,
        'exitDark' => 1725617,
        'evacuation' => 5213806,
        'aisles' => 32550092,
        'shelves' => 16211537,
        'boxLabel' => 9594419,
        'boxKraft' => 17260157,
        'platformSunset' => 87236,
        'platformsAerial' => 9336586,
        'platformRig' => 16830015,
        'solarRows' => 6996421,
        'cairoNile' => 12607742,
        'cairoSkyline' => 11300438,
        'workshop' => 3760930,
        'installer' => 28196526,
    ],

    'service_categories' => [
        'digital' => ['en' => 'Digital Services', 'ar' => 'الخدمات الرقمية'],
        'printing' => ['en' => 'Printing', 'ar' => 'الطباعة'],
        'safety' => ['en' => 'Safety Signs', 'ar' => 'لافتات السلامة'],
    ],

    // slug => category, icon, tag colour, card colour, photo
    'services' => [
        'social' => ['digital', 'social', 'blue', 'orange', 'tablet'],
        'web' => ['digital', 'web', 'orange', 'yellow', 'designerIMac'],
        'identity' => ['digital', 'identity', 'signal', 'black', 'swatchHands'],
        'print' => ['printing', 'print', 'green', 'black', 'pressClose'],
        'signs' => ['safety', 'signs', 'yellow', 'orange', 'signHighVoltage'],
        'photo' => ['digital', 'photo', 'grey', 'yellow', 'studioDesk'],
    ],

    // sector slug => client names (proper nouns, the same in both languages)
    'clients' => [
        'energy' => ['Apache', 'Saipem', 'Khalda Petroleum', 'North Petroleum'],
        'retail' => ['Lulu Hypermarket', 'Metro Markets', 'First1'],
        'food' => ['Agthia', 'Toubar Dairy'],
        'realestate' => ['Talaat Moustafa Group', 'Arkan Developers'],
        'finance' => ['Chance Insurance'],
    ],

    // slug => services, photo
    'projects' => [
        'retail' => [['social', 'print'], 'shelves'],
        'offshore' => [['signs'], 'platformRig'],
        'dairy' => [['print', 'photo'], 'boxLabel'],
        'realestate' => [['web', 'photo'], 'cairoSkyline'],
        'catalog' => [['print'], 'oldPress'],
        'solar' => [['signs'], 'solarRows'],
        'identity' => [['identity', 'print'], 'pantoneFan'],
        'oilfield' => [['signs'], 'platformSunset'],
        'pos' => [['print'], 'aisles'],
    ],

    // category slug => tag colour
    'post_categories' => ['safety' => 'yellow', 'brand' => 'signal', 'print' => 'green'],

    // slug => category, date, photo
    'posts' => [
        'iso-7010' => ['safety', '2026-10-12', 'exitHall'],
        'brand-refresh' => ['brand', '2026-09-28', 'swatchMeeting'],
        'offset-digital' => ['print', '2026-09-09', 'pressMan'],
        'photoluminescent' => ['safety', '2026-08-21', 'platformsAerial'],
        'ramadan-social' => ['brand', '2026-08-02', 'tablet'],
        'pos-fmcg' => ['print', '2026-07-15', 'boxKraft'],
    ],

    'sizes' => ['200×200 mm', '300×300 mm', '450×450 mm', '600×600 mm'],

    // code => type, symbol, materials, sectors
    'signs' => [
        'W001' => ['warning', 'excl', ['aluminium', 'reflective'], ['oil', 'offshore', 'marine', 'renew']],
        'W012' => ['warning', 'bolt', ['aluminium', 'reflective'], ['oil', 'renew']],
        'W021' => ['warning', 'flame', ['aluminium'], ['oil', 'offshore', 'marine']],
        'W016' => ['warning', 'toxic', ['aluminium', 'reflective'], ['oil', 'offshore']],
        'P002' => ['prohibition', 'smoke', ['acrylic', 'aluminium'], ['oil', 'offshore', 'marine', 'renew']],
        'P013' => ['prohibition', 'phone', ['acrylic', 'aluminium'], ['oil', 'offshore']],
        'M014' => ['mandatory', 'helmet', ['aluminium', 'acrylic'], ['oil', 'offshore', 'renew']],
        'M004' => ['mandatory', 'goggles', ['aluminium', 'acrylic'], ['oil', 'offshore', 'marine', 'renew']],
        'M015' => ['mandatory', 'vest', ['aluminium'], ['oil', 'renew']],
        'E001' => ['emergency', 'exit', ['photoluminescent'], ['oil', 'offshore', 'marine', 'renew']],
        'E007' => ['emergency', 'muster', ['photoluminescent', 'reflective'], ['oil', 'offshore', 'marine']],
        'E003' => ['emergency', 'firstaid', ['photoluminescent', 'acrylic'], ['oil', 'offshore', 'marine', 'renew']],
        'F001' => ['fire', 'ext', ['photoluminescent'], ['oil', 'offshore', 'marine', 'renew']],
        'F002' => ['fire', 'hose', ['photoluminescent'], ['oil', 'offshore', 'marine']],
        'F005' => ['fire', 'alarm', ['photoluminescent', 'acrylic'], ['oil', 'offshore', 'renew']],
    ],

    'sign_type_colors' => [
        'warning' => 'yellow',
        'prohibition' => 'grey',
        'mandatory' => 'grey',
        'emergency' => 'grey',
        'fire' => 'grey',
    ],

    // location => [translation key under "nav" => address]
    'menus' => [
        'header' => [
            'home' => '/', 'about' => '/about', 'services' => '/services', 'projects' => '/projects',
            'signs' => '/safety-signs', 'clients' => '/clients', 'blog' => '/blog', 'contact' => '/contact',
        ],
        'footer' => [
            'home' => '/', 'about' => '/about', 'services' => '/services', 'projects' => '/projects',
            'signs' => '/safety-signs',
        ],
    ],
];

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
        'energy' => [
            'Apache',
            'Saipem',
            'Khalda Petroleum',
            'North Petroleum',
            'Egyptian Drilling Company (EDC)',
            'National Drilling Company (NDC)',
            'NRG Global',
            'Air Liquide',
            'ETF Orascom',
        ],
        'retail' => [
            'Lulu Hypermarket',
            'Metro Markets',
            'First1',
            'BIM Stores',
            'Al Othaim',
            'Khair Zaman Market',
            'Goodies Market',
        ],
        'food' => ['Agthia', 'Toubar Dairy', 'Edafco (Viva Juice)', 'Silo Foods', 'Vileda', 'Glad'],
        'realestate' => [
            'Talaat Moustafa Group',
            'Arkan Developers',
            'Hills Construction',
            'Fairfax Real Estate Developers',
            'African Developers Group (ADG)',
            'M2 Facility Management',
        ],
        'finance' => ['Chance Insurance', 'Bayt El Mal Financial Consultants'],
        'industrial' => ['G-Pack', 'Pack-Tec', 'Grand Plast', 'Print4Pack', 'Magic Wood'],
        'medical' => ['Amecath Medical Industries', 'Sunrise Fertility Center', 'Medical Destination'],
        'technology' => ['Xceed', 'iNetwork Solutions', 'CIT (Vericash)', 'Office Land'],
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

    // search-engine title, description and keywords of pages and services
    'seo' => [
        'pages' => [
            'home' => [
                'en' => [
                    'meta_title' => 'Advertising Agency in Cairo, Egypt | Brandology',
                    'meta_description' => 'Full-service advertising agency in Cairo since 2008: branding, digital marketing, web design, printing, packaging and ISO 7010 safety signs.',
                    'meta_keywords' => 'advertising agency in Egypt, advertising agency Cairo, branding agency, digital marketing agency, printing company Cairo, safety signs Egypt',
                ],
                'ar' => [
                    'meta_title' => 'وكالة دعاية وإعلان في القاهرة | براندولوجي',
                    'meta_description' => 'وكالة دعاية وإعلان متكاملة في القاهرة منذ 2008: هوية بصرية، تسويق إلكتروني، تصميم مواقع، طباعة، عبوات ولافتات سلامة ISO 7010.',
                    'meta_keywords' => 'وكالة دعاية وإعلان, شركة دعاية وإعلان في القاهرة, تسويق إلكتروني, هوية بصرية, شركة طباعة, لافتات السلامة',
                ],
            ],
            'about' => [
                'en' => [
                    'meta_title' => 'About Our Cairo Advertising Agency | Brandology',
                    'meta_description' => 'Brand builders since 2008. 25+ years of leadership experience, 70+ clients and 2000+ completed projects in advertising, marketing and print.',
                    'meta_keywords' => 'about Brandology, advertising company in Egypt, brand builders, marketing agency Maadi',
                ],
                'ar' => [
                    'meta_title' => 'من نحن | براندولوجي للدعاية والإعلان',
                    'meta_description' => 'صُنّاع علامات تجارية منذ 2008: أكثر من 25 عاماً من الخبرة القيادية و70 عميلاً و2000 مشروع في الإعلان والتسويق والطباعة.',
                    'meta_keywords' => 'براندولوجي, شركة إعلانات في مصر, وكالة تسويق في المعادي',
                ],
            ],
            'services' => [
                'en' => [
                    'meta_title' => 'Advertising, Marketing & Printing Services | Brandology',
                    'meta_description' => 'Corporate identity, social media, SEO, web and app development, offset and digital printing, packaging, POS, photography and safety signs.',
                    'meta_keywords' => 'advertising services Egypt, marketing services Cairo, printing services, web development, POS materials',
                ],
                'ar' => [
                    'meta_title' => 'خدمات الدعاية والتسويق والطباعة | براندولوجي',
                    'meta_description' => 'هوية مؤسسية، إدارة سوشيال ميديا، SEO، تصميم مواقع وتطبيقات، طباعة أوفست ورقمية، تغليف، مواد نقاط البيع، تصوير ولافتات سلامة.',
                    'meta_keywords' => 'خدمات دعاية وإعلان, خدمات تسويق, خدمات طباعة, تصميم مواقع, مواد نقاط البيع',
                ],
            ],
            'projects' => [
                'en' => [
                    'meta_title' => 'Branding, Print & Web Portfolio | Brandology',
                    'meta_description' => 'See our portfolio of corporate identity, packaging, catalogue, website, digital marketing and safety signage projects in Egypt.',
                    'meta_keywords' => 'advertising portfolio, branding projects Egypt, packaging design work, website design portfolio',
                ],
                'ar' => [
                    'meta_title' => 'أعمالنا في الهوية والطباعة والمواقع | براندولوجي',
                    'meta_description' => 'شاهد أعمالنا في الهوية المؤسسية والعبوات والكتالوجات والمواقع والتسويق الإلكتروني ولافتات السلامة في مصر.',
                    'meta_keywords' => 'معرض أعمال, تصميم هوية, تصميم عبوات, تصميم مواقع',
                ],
            ],
            'safety-signs' => [
                'en' => [
                    'meta_title' => 'Safety Signs in Egypt, ISO 7010 | Brandology',
                    'meta_description' => 'Industrial safety signs made in Egypt for oil & gas, offshore, marine and renewable energy: warning, mandatory, fire and exit signs.',
                    'meta_keywords' => 'safety signs Egypt, ISO 7010 signs, industrial safety signage, oil and gas safety signs, photoluminescent exit signs',
                ],
                'ar' => [
                    'meta_title' => 'لافتات السلامة في مصر ISO 7010 | براندولوجي',
                    'meta_description' => 'لافتات سلامة صناعية صناعة مصرية للبترول والغاز والمنصات البحرية والطاقة المتجددة: تحذير وإلزام وإطفاء ومخارج طوارئ.',
                    'meta_keywords' => 'لافتات السلامة, علامات السلامة المهنية, لافتات ISO 7010, لافتات فسفورية, مخارج الطوارئ',
                ],
            ],
            'clients' => [
                'en' => [
                    'meta_title' => 'Our Clients: 70+ Companies in Egypt | Brandology',
                    'meta_description' => 'Companies in petroleum, FMCG, retail, real estate, industrial and medical sectors that trust Brandology.',
                    'meta_keywords' => 'Brandology clients, advertising agency for oil and gas, FMCG marketing agency Egypt',
                ],
                'ar' => [
                    'meta_title' => 'عملاؤنا: أكثر من 70 شركة | براندولوجي',
                    'meta_description' => 'شركات في البترول والسلع الاستهلاكية والتجزئة والعقارات والصناعة والقطاع الطبي تثق في براندولوجي.',
                    'meta_keywords' => 'عملاء براندولوجي, وكالة إعلان لشركات البترول',
                ],
            ],
            'blog' => [
                'en' => [
                    'meta_title' => 'Branding, Marketing & Safety Signage Blog | Brandology',
                    'meta_description' => 'Guides on branding, digital marketing, offset and digital printing, and ISO 7010 safety signs for businesses in Egypt.',
                    'meta_keywords' => 'marketing blog Egypt, branding tips, printing guide, ISO 7010 guide',
                ],
                'ar' => [
                    'meta_title' => 'مدونة التسويق والهوية والطباعة | براندولوجي',
                    'meta_description' => 'مقالات عن الهوية التجارية والتسويق الإلكتروني والطباعة ولافتات السلامة للشركات في مصر.',
                    'meta_keywords' => 'مدونة تسويق, نصائح الهوية التجارية, دليل الطباعة',
                ],
            ],
            'contact' => [
                'en' => [
                    'meta_title' => 'Contact Our Advertising Agency in Cairo | Brandology',
                    'meta_description' => 'Visit us at 46 Al-Nasr St., Maadi, call +20 100 166 4420 or email info@brandologyadv.com. We reply within one working day.',
                    'meta_keywords' => 'contact advertising agency Cairo, advertising agency Maadi',
                ],
                'ar' => [
                    'meta_title' => 'تواصل معنا | وكالة إعلانية في المعادي',
                    'meta_description' => 'زرنا في 46 شارع النصر بالمعادي أو اتصل على 4420 166 100 20+ أو راسلنا على info@brandologyadv.com.',
                    'meta_keywords' => 'تواصل مع وكالة إعلانية, شركة دعاية في المعادي',
                ],
            ],
            'quote' => [
                'en' => [
                    'meta_title' => 'Request a Quote: Print, Branding & Signs | Brandology',
                    'meta_description' => 'Get a priced quotation for safety signs, printing, packaging, branding or digital marketing within one working day.',
                    'meta_keywords' => 'printing quote Egypt, safety signs price, branding quotation',
                ],
                'ar' => [
                    'meta_title' => 'اطلب عرض سعر | براندولوجي',
                    'meta_description' => 'احصل على عرض سعر للافتات السلامة أو الطباعة أو العبوات أو الهوية أو التسويق خلال يوم عمل واحد.',
                    'meta_keywords' => 'عرض سعر طباعة, أسعار لافتات السلامة',
                ],
            ],
        ],
        'services' => [
            'social' => [
                'en' => [
                    'meta_title' => 'Digital Marketing Agency in Cairo | Brandology',
                    'meta_description' => 'Social media management, SEO, content marketing, media buying and e-commerce marketing for businesses in Egypt.',
                    'meta_keywords' => 'digital marketing agency Cairo, social media management Egypt, SEO company Egypt, media buying',
                ],
                'ar' => [
                    'meta_title' => 'شركة تسويق إلكتروني في القاهرة | براندولوجي',
                    'meta_description' => 'إدارة السوشيال ميديا وتحسين محركات البحث SEO والتسويق بالمحتوى والإعلانات المموّلة للشركات والمتاجر الإلكترونية في مصر.',
                    'meta_keywords' => 'شركة تسويق إلكتروني, إدارة سوشيال ميديا, تحسين محركات البحث',
                ],
            ],
            'web' => [
                'en' => [
                    'meta_title' => 'Web Design & App Development in Egypt | Brandology',
                    'meta_description' => 'Corporate websites, e-commerce and mobile apps in Arabic and English, built fast and SEO-ready by our Cairo team.',
                    'meta_keywords' => 'web design company Egypt, website development Cairo, mobile app development, e-commerce website',
                ],
                'ar' => [
                    'meta_title' => 'شركة تصميم مواقع وتطبيقات في مصر | براندولوجي',
                    'meta_description' => 'مواقع شركات ومتاجر إلكترونية وتطبيقات موبايل بالعربية والإنجليزية، سريعة ومهيأة لمحركات البحث.',
                    'meta_keywords' => 'تصميم مواقع, شركة برمجة, تطبيقات موبايل, متجر إلكتروني',
                ],
            ],
            'identity' => [
                'en' => [
                    'meta_title' => 'Brand Identity & Logo Design in Egypt | Brandology',
                    'meta_description' => 'Logo design, corporate identity manuals, packaging design and company profiles from a Cairo branding agency.',
                    'meta_keywords' => 'brand identity design Egypt, logo design Cairo, corporate identity, branding agency',
                ],
                'ar' => [
                    'meta_title' => 'تصميم هوية بصرية وشعارات في مصر | براندولوجي',
                    'meta_description' => 'تصميم الشعارات ودليل الهوية المؤسسية والعبوات وملف الشركة من وكالة هوية تجارية في القاهرة.',
                    'meta_keywords' => 'تصميم هوية بصرية, تصميم لوجو, الهوية المؤسسية',
                ],
            ],
            'print' => [
                'en' => [
                    'meta_title' => 'Printing & Packaging Company in Cairo | Brandology',
                    'meta_description' => 'Offset, digital and UV printing, catalogues, packaging, paper bags, stickers and POS displays with in-house finishing.',
                    'meta_keywords' => 'printing company Cairo, offset printing Egypt, packaging company, catalogue printing, POS displays',
                ],
                'ar' => [
                    'meta_title' => 'شركة طباعة وتغليف في القاهرة | براندولوجي',
                    'meta_description' => 'طباعة أوفست ورقمية وUV للكتالوجات والعبوات والحقائب الورقية والملصقات وحوامل العرض، مع التشطيب الكامل.',
                    'meta_keywords' => 'شركة طباعة, طباعة أوفست, طباعة كتالوجات, تصنيع علب, ستاندات عرض',
                ],
            ],
            'signs' => [
                'en' => [
                    'meta_title' => 'Industrial Safety Signage Services | Brandology',
                    'meta_description' => 'Site surveys, ISO 7010 signs, custom bilingual safety boards and installation for industrial sites in Egypt.',
                    'meta_keywords' => 'safety signage company Egypt, industrial safety boards, ISO 7010 supplier',
                ],
                'ar' => [
                    'meta_title' => 'تصنيع وتركيب لافتات السلامة الصناعية | براندولوجي',
                    'meta_description' => 'معاينة المواقع ولافتات ISO 7010 ولوحات سلامة بلغتين وتركيبها في المنشآت الصناعية بمصر.',
                    'meta_keywords' => 'شركة لافتات سلامة, لوحات السلامة الصناعية, توريد لافتات',
                ],
            ],
            'photo' => [
                'en' => [
                    'meta_title' => 'Product & Commercial Photography Cairo | Brandology',
                    'meta_description' => 'Product, corporate and industrial photography, video and motion graphics for brands in Egypt.',
                    'meta_keywords' => 'product photography Cairo, commercial photography Egypt, motion graphics',
                ],
                'ar' => [
                    'meta_title' => 'تصوير منتجات وإعلانات في القاهرة | براندولوجي',
                    'meta_description' => 'تصوير منتجات وشركات ومواقع صناعية وفيديو وموشن جرافيك للعلامات التجارية في مصر.',
                    'meta_keywords' => 'تصوير منتجات, تصوير إعلاني, موشن جرافيك',
                ],
            ],
        ],
    ],
];

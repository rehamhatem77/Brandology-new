<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: #f5f5f3;
            }

            html.dark {
                background-color: #14151a;
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        {{-- <link rel="icon" href="/favicon.svg" type="image/svg+xml"> --}}
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        {{-- Brandology site fonts: Archivo, Roboto, IBM Plex Mono / Sans Arabic, Caveat --}}
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800;900&family=Roboto:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Caveat:wght@700&display=swap">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        {{-- Search-engine and sharing tags of public pages, written by the server for crawlers --}}
        @php($seo = $page['props']['seo'] ?? null)
        @if ($seo)
            <meta name="description" content="{{ $seo['description'] }}">
            <meta name="keywords" content="{{ $seo['keywords'] }}">
            <meta name="robots" content="{{ $seo['noIndex'] ? 'noindex, nofollow' : 'index, follow' }}">
            <link rel="canonical" href="{{ $seo['canonical'] }}">
            @foreach ($seo['alternates'] as $code => $address)
                <link rel="alternate" hreflang="{{ $code }}" href="{{ $address }}">
            @endforeach
            <meta property="og:type" content="website">
            <meta property="og:title" content="{{ $seo['ogTitle'] }}">
            <meta property="og:description" content="{{ $seo['ogDescription'] }}">
            <meta property="og:url" content="{{ $seo['canonical'] }}">
            <meta property="og:locale" content="{{ app()->getLocale() === 'ar' ? 'ar_EG' : 'en_US' }}">
            @if ($seo['image'])
                <meta property="og:image" content="{{ $seo['image'] }}">
                <meta name="twitter:card" content="summary_large_image">
            @endif
        @endif
        <x-inertia::head>
            <title>{{ $seo['title'] ?? config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        {{-- The public site opens with the preloader; app screens (auth, settings, dashboard) do not. --}}
        @unless (\Illuminate\Support\Str::startsWith($page['component'] ?? '', ['auth/', 'settings/', 'admin/']))
            @include('partials.preloader')
        @endunless

        <x-inertia::app />
    </body>
</html>

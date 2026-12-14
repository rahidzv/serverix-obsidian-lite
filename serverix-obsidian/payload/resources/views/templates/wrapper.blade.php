<!DOCTYPE html>
<html>
    <head>
        <title>{{ config('app.name', 'Pterodactyl') }}</title>

        @section('meta')
            <meta charset="utf-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" name="viewport">
            <meta name="csrf-token" content="{{ csrf_token() }}">
            <meta name="robots" content="noindex">
            <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png">
            <link rel="icon" type="image/png" href="/favicons/favicon-32x32.png" sizes="32x32">
            <link rel="icon" type="image/png" href="/favicons/favicon-16x16.png" sizes="16x16">
            <link rel="manifest" href="/favicons/manifest.json">
            <link rel="mask-icon" href="/favicons/safari-pinned-tab.svg" color="#bc6e3c">
            <link rel="shortcut icon" href="/favicons/favicon.ico">
            <meta name="msapplication-config" content="/favicons/browserconfig.xml">
            <meta name="theme-color" content="#0e4688">
        @show

        @section('user-data')
            @if(!is_null(Auth::user()))
                <script>
                    window.PterodactylUser = {!! json_encode(Auth::user()->toVueObject()) !!};
                </script>
            @endif
            @if(!empty($siteConfiguration))
                <script>
                    window.SiteConfiguration = {!! json_encode($siteConfiguration) !!};
                </script>
            @endif
        @show

        @section('theme')
            <style id="pterodactyl-theme">{!! $panelTheme['css'] ?? '' !!}</style>
            <script>
                window.PterodactylTheme = {!! json_encode($panelTheme['settings'] ?? []) !!};

                (function () {
                    try {
                        var mode = localStorage.getItem('serverix_theme_mode');

                        if (mode !== 'light' && mode !== 'dark') {
                            mode = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
                        }

                        document.documentElement.dataset.theme = mode;
                        document.documentElement.classList.add(mode);

                        if (mode === 'light') {
                            var style = document.documentElement.style;
                            style.setProperty('--color-surface-950', '203 213 225');
                            style.setProperty('--color-surface-900', '248 250 252');
                            style.setProperty('--color-surface-850', '255 255 255');
                            style.setProperty('--color-surface-800', '241 245 249');
                            style.setProperty('--color-surface-700', '226 232 240');
                        }
                    } catch (e) {
                        document.documentElement.dataset.theme = 'dark';
                    }
                })();
            </script>
        @show

        @yield('assets')

        @include('layouts.scripts')
    </head>
    <body class="{{ $css['body'] ?? 'bg-neutral-50' }}">
        @section('content')
            @yield('above-container')
            @yield('container')
            @yield('below-container')
        @show
        @section('scripts')
            {!! $asset->js('main.js') !!}
        @show
    </body>
</html>

<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth bg-[#0D0D0D]">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#0D0D0D">
        <meta name="color-scheme" content="dark">

        <title inertia>{{ config('app.name', 'StudioKode') }}</title>
        <link rel="icon" type="image/png" href="/assets/logo/favicon.png">
        <link rel="apple-touch-icon" href="/assets/logo/favicon.png">

        <!-- Google Fonts: Instrument Serif, Cormorant Garamond, Plus Jakarta Sans, and Poppins Bold -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Poppins:wght@700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
        <noscript>
            <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Poppins:wght@700&display=swap">
        </noscript>

        <!-- Scripts & Styles -->
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-[#0D0D0D] text-[#EAFFD0] selection:bg-[#224F10] selection:text-[#EAFFD0] min-h-screen flex flex-col">
        <script data-page="app" type="application/json">{!! json_encode($page, JSON_HEX_TAG) !!}</script>
        <div id="app" data-page="{{ json_encode($page) }}">
            <!-- Instant Branded Loading Shell for StudioKode -->
            <div id="app-skeleton" class="min-h-screen flex flex-col items-center justify-center bg-[#0D0D0D] text-[#EAFFD0] px-6 select-none relative overflow-hidden" style="background-color: #0D0D0D; color: #EAFFD0;">
                <div class="relative z-10 max-w-md w-full flex flex-col items-center text-center space-y-8">
                    <!-- Kode Landscape Studio Official Leaf Emblem -->
                    <picture class="block">
                        <source srcset="/assets/logo/kode-logo-mark.webp" type="image/webp">
                        <img src="/assets/logo/kode-logo-mark.png" alt="StudioKode, Kode Landscape Studio" class="h-36 sm:h-44 w-auto object-contain mx-auto" width="320" height="435">
                    </picture>

                    <div class="w-full max-w-xs space-y-3">
                        <div class="h-[2.5px] bg-[#224F10]/20 border border-[#EAFFD0]/15 rounded-full w-full overflow-hidden" style="height: 2.5px; background-color: rgba(34, 79, 16, 0.2); border: 1px solid rgba(234, 255, 208, 0.15); border-radius: 9999px; width: 100%;">
                            <div class="h-full bg-gradient-to-r from-[#224F10] to-[#B0E454] w-1/3 rounded-full" style="height: 100%; width: 33.3333%; background-color: #B0E454; border-radius: 9999px;"></div>
                        </div>
                        <div class="text-[10px] tracking-[0.22em] font-sans text-[#EAFFD0]/65 uppercase" style="color: rgba(234, 255, 208, 0.65); letter-spacing: 0.22em;">
                            StudioKode &middot; Landscape Architecture
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </body>
</html>

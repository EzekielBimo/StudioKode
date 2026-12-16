<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth bg-[#0D0D0D]">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#0D0D0D">
        <meta name="color-scheme" content="dark">

        <title inertia>{{ config('app.name', 'StudioKode') }}</title>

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
                <div class="relative z-10 max-w-xl w-full flex flex-col items-center text-center space-y-6">
                    <!-- StudioKode Official Logo Brand Mark -->
                    <div class="relative flex items-center justify-center p-4 rounded-3xl bg-[#224F10]/15 border border-[#EAFFD0]/15 mb-1" style="background-color: rgba(34, 79, 16, 0.15); border: 1px solid rgba(234, 255, 208, 0.15); border-radius: 1.5rem;">
                        <picture>
                            <source srcset="/assets/logo/kode-logo.webp" type="image/webp">
                            <img src="/assets/logo/kode-logo.png" alt="StudioKode" class="h-12 sm:h-14 w-auto object-contain" width="1024" height="409">
                        </picture>
                    </div>

                    <div class="space-y-1.5">
                        <div class="text-xs uppercase tracking-[0.25em] text-[#B0E454] font-medium" style="color: #B0E454; letter-spacing: 0.25em;">
                            StudioKode
                        </div>
                        <div class="text-[11px] tracking-[0.18em] text-[#EAFFD0]/70 uppercase font-light" style="color: rgba(234, 255, 208, 0.7); letter-spacing: 0.18em;">
                            Landscape Architecture
                        </div>
                    </div>

                    <div class="w-full max-w-sm pt-4 space-y-3">
                        <div class="h-1.5 bg-[#224F10]/20 border border-[#EAFFD0]/15 rounded-full w-4/5 mx-auto overflow-hidden" style="height: 0.375rem; background-color: rgba(34, 79, 16, 0.2); border: 1px solid rgba(234, 255, 208, 0.15); border-radius: 9999px; width: 80%; margin: 0 auto;">
                            <div class="h-full bg-gradient-to-r from-[#224F10] to-[#B0E454] w-2/3 rounded-full" style="height: 100%; width: 66.6667%; background-color: #B0E454; border-radius: 9999px;"></div>
                        </div>
                        <div class="text-[10px] tracking-[0.2em] font-sans text-[#B0E454] uppercase">
                            Calibrating Living Topography
                        </div>
                    </div>

                    <div class="flex items-center justify-center gap-3 pt-2">
                        <div class="h-8 w-24 bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-full" style="height: 2rem; width: 6rem; background-color: rgba(34, 79, 16, 0.15); border: 1px solid rgba(234, 255, 208, 0.15); border-radius: 9999px;"></div>
                        <div class="h-8 w-24 bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-full" style="height: 2rem; width: 6rem; background-color: rgba(34, 79, 16, 0.15); border: 1px solid rgba(234, 255, 208, 0.15); border-radius: 9999px;"></div>
                    </div>
                </div>
            </div>
        </div>
    </body>
</html>

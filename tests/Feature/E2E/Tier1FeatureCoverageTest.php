<?php

namespace Tests\Feature\E2E;

use App\Models\Project;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

class Tier1FeatureCoverageTest extends E2ETestCase
{
    /*
    |--------------------------------------------------------------------------
    | Feature 1: Brand Palette Tokens & Root Shell (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f1_tailwind_defines_strictly_four_official_brand_colors(): void
    {
        $tailwind = file_get_contents(base_path('tailwind.config.js'));

        $this->assertMatchesRegularExpression("/(['\"]?)jet(['\"]?)\s*:\s*(?:['\"]#0D0D0D['\"]|\{[^}]*#0D0D0D)/i", $tailwind, 'Tailwind must configure jet with #0D0D0D');
        $this->assertMatchesRegularExpression("/(['\"]?)forest(['\"]?)\s*:\s*(?:['\"]#224F10['\"]|\{[^}]*#224F10)/i", $tailwind, 'Tailwind must configure forest with #224F10');
        $this->assertMatchesRegularExpression("/(['\"]?)ivory(['\"]?)\s*:\s*(?:['\"]#EAFFD0['\"]|\{[^}]*#EAFFD0)/i", $tailwind, 'Tailwind must configure ivory with #EAFFD0');
        $this->assertMatchesRegularExpression("/(['\"]?)lime(['\"]?)\s*:\s*(?:['\"]#B0E454['\"]|\{[^}]*#B0E454)/i", $tailwind, 'Tailwind must configure lime with #B0E454');
        $this->assertStringContainsString('Instrument Serif', $tailwind, 'Tailwind must configure Instrument Serif');

        $this->assertDoesNotMatchRegularExpression('/\bobsidian\b/i', $tailwind, 'Tailwind must remove legacy obsidian token family');
        $this->assertDoesNotMatchRegularExpression('/\bmoss\b/i', $tailwind, 'Tailwind must remove legacy moss token family');
        $this->assertDoesNotMatchRegularExpression('/\bstudio\s*:/i', $tailwind, 'Tailwind must remove legacy studio token family');
        $this->assertUsesOnlyFourBrandColors($tailwind, 'tailwind.config.js');
    }

    public function test_t1_f1_css_defines_four_brand_css_variables_without_legacy_tokens(): void
    {
        $css = file_get_contents(resource_path('css/app.css'));

        $this->assertStringContainsString('--color-jet-black: #0D0D0D', $css);
        $this->assertStringContainsString('--color-forest-green: #224F10', $css);
        $this->assertStringContainsString('--color-soft-ivory: #EAFFD0', $css);
        $this->assertStringContainsString('--color-lime-green: #B0E454', $css);
        $this->assertStringContainsString('color-scheme: dark', $css);
        $this->assertMatchesRegularExpression('/h1,\s*h2,\s*h3,\s*h4,\s*\.font-serif/i', $css);
        $this->assertStringContainsString('Instrument Serif', $css);
        $this->assertStringContainsString('::selection', $css);

        $this->assertUsesOnlyFourBrandColors($css, 'resources/css/app.css');
    }

    public function test_t1_f1_root_blade_and_live_html_enforce_jet_black_shell_and_typography(): void
    {
        $blade = file_get_contents(resource_path('views/app.blade.php'));
        $this->assertUsesOnlyFourBrandColors($blade, 'resources/views/app.blade.php');
        $this->assertStringContainsString('Instrument+Serif', $blade);
        $this->assertStringContainsString('Plus+Jakarta+Sans', $blade);
        $this->assertStringContainsString("@vite(['resources/css/app.css', 'resources/js/app.jsx'])", $blade);

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertSee('<meta name="color-scheme" content="dark">', false);
        $response->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
        $response->assertSee('Instrument+Serif', false);
    }

    public function test_t1_f1_inertia_progress_bar_uses_lime_green_accent(): void
    {
        $appJsx = file_get_contents(resource_path('js/app.jsx'));
        $this->assertStringContainsString('progress:', $appJsx);
        $this->assertStringContainsString('#B0E454', $appJsx, 'Inertia progress bar must use Lime Green (#B0E454)');
    }

    public function test_t1_f1_production_build_config_and_manifest_valid(): void
    {
        $packageJson = json_decode(file_get_contents(base_path('package.json')), true);
        $this->assertIsArray($packageJson);
        $this->assertStringContainsString('vite build', $packageJson['scripts']['build'] ?? '');

        $viteConfig = file_get_contents(base_path('vite.config.js'));
        $this->assertStringContainsString('laravel-vite-plugin', $viteConfig);
        $this->assertStringContainsString('@vitejs/plugin-react', $viteConfig);

        $this->assertNodeE2ESuitePasses('tokens');
    }

    public function test_t1_f1_unused_legacy_scaffold_files_cleaned_or_compliant(): void
    {
        $welcomeBlade = resource_path('views/welcome.blade.php');
        if (file_exists($welcomeBlade)) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents($welcomeBlade), 'resources/views/welcome.blade.php');
        } else {
            $this->assertFileDoesNotExist($welcomeBlade);
        }

        foreach ([
            base_path('lib/utils.js'),
            base_path('components/uilayouts/liquid-glass.jsx'),
            resource_path('js/lib/utils.js'),
            resource_path('js/Components/UI/liquid-glass.jsx'),
        ] as $optionalPath) {
            if (file_exists($optionalPath)) {
                $this->assertUsesOnlyFourBrandColors(file_get_contents($optionalPath), $optionalPath);
            } else {
                $this->assertFileDoesNotExist($optionalPath);
            }
        }

        $appBlade = file_get_contents(resource_path('views/app.blade.php'));
        $appCss = file_get_contents(resource_path('css/app.css'));
        $tailwindConfig = file_get_contents(base_path('tailwind.config.js'));
        $this->assertStringNotContainsString('liquid-glass', $appBlade . $appCss . $tailwindConfig);
        $this->assertStringNotContainsString('welcome.blade', $appBlade . $appCss . $tailwindConfig);
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 2: Public Layout, Nav & Shared UI Primitives (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f2_public_layout_uses_jet_black_canvas_and_four_color_flash_banners(): void
    {
        $layout = file_get_contents(resource_path('js/Layouts/PublicLayout.jsx'));
        $this->assertStringContainsString('min-h-screen', $layout);
        $this->assertStringContainsString('<Navbar', $layout);
        $this->assertStringContainsString('<Footer', $layout);
        $this->assertTrue(
            str_contains($layout, '#0D0D0D') || str_contains($layout, 'bg-jet'),
            'PublicLayout must use Jet Black (#0D0D0D) canvas'
        );
        $this->assertTrue(
            str_contains($layout, '#EAFFD0') || str_contains($layout, 'text-ivory'),
            'PublicLayout must use Soft Ivory (#EAFFD0) base text'
        );
        $this->assertUsesOnlyFourBrandColors($layout, 'resources/js/Layouts/PublicLayout.jsx');
    }

    public function test_t1_f2_navbar_and_mobile_menu_conform_to_four_color_palette_and_routes(): void
    {
        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $mobileMenu = file_get_contents(resource_path('js/Components/Navigation/MobileMenu.jsx'));

        $this->assertStringContainsString('/projects', $navbar);
        $this->assertStringContainsString('/studio', $navbar);
        $this->assertStringContainsString('/contact', $navbar);
        $this->assertStringContainsString('rounded-full', $navbar);
        $this->assertStringContainsString('aria-label="Mobile Navigation"', $mobileMenu);
        $this->assertStringContainsString('navItems', $mobileMenu);

        $this->assertUsesOnlyFourBrandColors($navbar, 'resources/js/Components/Navigation/Navbar.jsx');
        $this->assertUsesOnlyFourBrandColors($mobileMenu, 'resources/js/Components/Navigation/MobileMenu.jsx');
    }

    public function test_t1_f2_footer_renders_brand_ateliers_and_four_color_palette(): void
    {
        $footer = file_get_contents(resource_path('js/Components/Navigation/Footer.jsx'));

        $this->assertStringContainsString('StudioKode', $footer);
        $this->assertStringContainsString('Kyoto', $footer);
        $this->assertTrue(
            str_contains($footer, 'Z&uuml;rich') || str_contains($footer, 'Zurich') || str_contains($footer, 'Zürich'),
            'Footer must reference Zurich atelier'
        );
        $this->assertStringContainsString('Melbourne', $footer);
        foreach (['/', '/projects', '/studio', '/contact'] as $route) {
            $this->assertStringContainsString($route, $footer);
        }
        $this->assertDoesNotMatchRegularExpression('/\bExploration\b|\bExplore\b/i', $footer, 'Footer must remove anti-slop Explore/Exploration heading');
        $this->assertUsesOnlyFourBrandColors($footer, 'resources/js/Components/Navigation/Footer.jsx');
    }

    public function test_t1_f2_ui_primitives_enforce_soft_organic_luxury_button_badge_input_modal(): void
    {
        $button = file_get_contents(resource_path('js/Components/UI/Button.jsx'));
        $badge = file_get_contents(resource_path('js/Components/UI/Badge.jsx'));
        $input = file_get_contents(resource_path('js/Components/UI/Input.jsx'));
        $modal = file_get_contents(resource_path('js/Components/UI/Modal.jsx'));
        $loading = file_get_contents(resource_path('js/Components/UI/LoadingScreen.jsx'));

        $this->assertStringContainsString('rounded-full', $button);
        $this->assertStringContainsString('duration-300', $button);
        $this->assertStringContainsString('ease-out', $button);
        $this->assertTrue(
            (str_contains($button, '#224F10') || str_contains($button, 'bg-forest'))
            && (str_contains($button, '#B0E454') || str_contains($button, 'border-lime'))
            && (str_contains($button, '#EAFFD0') || str_contains($button, 'text-ivory')),
            'Button primary must use #224F10 bg, #B0E454/40 border, and #EAFFD0 text'
        );

        $this->assertStringContainsString('onClose', $modal);
        $this->assertUsesOnlyFourBrandColors($button, 'UI/Button.jsx');
        $this->assertUsesOnlyFourBrandColors($badge, 'UI/Badge.jsx');
        $this->assertUsesOnlyFourBrandColors($input, 'UI/Input.jsx');
        $this->assertUsesOnlyFourBrandColors($modal, 'UI/Modal.jsx');
        $this->assertUsesOnlyFourBrandColors($loading, 'UI/LoadingScreen.jsx');
    }

    public function test_t1_f2_portfolio_primitives_preserve_anti_cls_and_four_color_palette(): void
    {
        $card = file_get_contents(resource_path('js/Components/Portfolio/ProjectCard.jsx'));
        $filterBar = file_get_contents(resource_path('js/Components/Portfolio/FilterBar.jsx'));
        $gallery = file_get_contents(resource_path('js/Components/Portfolio/ImageGallery.jsx'));

        $this->assertStringContainsString('aspect-[16/10]', $card);
        $this->assertStringContainsString('onSearchChange', $filterBar);
        $this->assertStringContainsString('onSortChange', $filterBar);

        $this->assertUsesOnlyFourBrandColors($card, 'Portfolio/ProjectCard.jsx');
        $this->assertUsesOnlyFourBrandColors($filterBar, 'Portfolio/FilterBar.jsx');
        $this->assertUsesOnlyFourBrandColors($gallery, 'Portfolio/ImageGallery.jsx');
    }

    public function test_t1_f2_node_ssr_renders_ui_and_portfolio_primitives_with_four_color_classes(): void
    {
        $this->assertNodeE2ESuitePasses('components');
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 3: Public Pages Palette, Showcase & Anti-Slop (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f3_home_page_delivers_canonical_props_and_four_color_anti_slop_markup(): void
    {
        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->has('featuredProjects', 3)
            ->has('statistics', 4)
            ->where('statistics.0.value', '15+')
            ->where('statistics.0.label', 'Years Experience')
            ->where('statistics.1.value', '48+')
            ->where('statistics.1.label', 'Curated Sanctuaries')
            ->where('statistics.2.label', 'Design Accolades')
            ->where('statistics.3.label', 'Ecological Integrity')
            ->has('philosophyHighlights', 3)
            ->where('philosophyHighlights.0.number', '01')
        );

        $homeJsx = file_get_contents(resource_path('js/Pages/Home/Index.jsx'));
        $this->assertStringContainsString('PublicLayout', $homeJsx);
        $this->assertUsesOnlyFourBrandColors($homeJsx, 'Pages/Home/Index.jsx');
        $this->assertDoesNotMatchRegularExpression('/\bExplore\s+(?:Sanctuaries|Works|Portfolio|Projects)\b/i', $homeJsx);
        $this->assertDoesNotMatchRegularExpression('/\bseamless(?:ly)?\b/i', $homeJsx);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $homeJsx);
    }

    public function test_t1_f3_projects_index_delivers_collection_counts_filters_and_four_color_markup(): void
    {
        $response = $this->get('/projects');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
            ->has('categoryCounts.all')
            ->has('categoryCounts.design')
            ->has('categoryCounts.construction')
            ->has('filters.search')
            ->has('filters.sort')
        );

        $projectsIndex = file_get_contents(resource_path('js/Pages/Projects/Index.jsx'));
        $this->assertTrue(
            str_contains($projectsIndex, 'grid-cols-1') && str_contains($projectsIndex, 'lg:grid-cols-3'),
            'Projects index must preserve responsive 3-column grid'
        );
        $this->assertUsesOnlyFourBrandColors($projectsIndex, 'Pages/Projects/Index.jsx');
        $this->assertDoesNotMatchRegularExpression('/\bseamless(?:ly)?\b/i', $projectsIndex);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $projectsIndex);
    }

    public function test_t1_f3_projects_show_delivers_project_images_related_and_four_color_markup(): void
    {
        $project = Project::published()->firstOrFail();
        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->has('project', fn (Assert $p) => $p
                ->where('slug', $project->slug)
                ->where('title', $project->title)
                ->has('area_size')
                ->has('location')
                ->etc()
            )
            ->has('images')
            ->has('relatedProjects')
        );

        $showJsx = file_get_contents(resource_path('js/Pages/Projects/Show.jsx'));
        $this->assertStringContainsString('grid-cols-2', $showJsx);
        $this->assertStringContainsString('md:grid-cols-4', $showJsx);
        $this->assertUsesOnlyFourBrandColors($showJsx, 'Pages/Projects/Show.jsx');
        $this->assertDoesNotMatchRegularExpression('/\bseamless(?:ly)?\b/i', $showJsx);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $showJsx);
    }

    public function test_t1_f3_studio_page_delivers_canonical_profile_philosophy_steps_team_accolades(): void
    {
        $response = $this->get('/studio');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Studio/Index')
            ->where('studio.name', 'Kode Landscape Studio')
            ->where('studio.founded', 2025)
            ->where('studio.location', 'Bali, Indonesia')
            ->has('philosophy', 4)
            ->where('philosophy.0.number', '01')
            ->has('conceptSteps', 5)
            ->where('conceptSteps.0.title', 'Contact Us')
            ->where('conceptSteps.4.title', 'Design & Build')
            ->has('team', 4)
            ->has('accolades', 3)
        );

        $studioJsx = file_get_contents(resource_path('js/Pages/Studio/Index.jsx'));
        $this->assertUsesOnlyFourBrandColors($studioJsx, 'Pages/Studio/Index.jsx');
        $this->assertDoesNotMatchRegularExpression('/\bExplore\s+(?:Sanctuaries|Works|Portfolio|Projects)\b/i', $studioJsx);
        $this->assertDoesNotMatchRegularExpression('/\bseamless(?:ly)?\b/i', $studioJsx);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $studioJsx);
    }

    public function test_t1_f3_database_projects_and_seeder_idempotency_preserved(): void
    {
        $this->seed(DatabaseSeeder::class);
        $projects = Project::published()->get();
        $this->assertGreaterThan(0, $projects->count());

        foreach ($projects as $project) {
            $this->assertNotEmpty($project->title);
            $this->assertNotEmpty($project->slug);
            $this->assertNotEmpty($project->location);
        }
    }

    public function test_t1_f3_all_public_pages_share_zero_legacy_palette_or_excess_backdrop_blur(): void
    {
        $publicPages = [
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
        ];

        foreach ($publicPages as $relativePath) {
            $content = file_get_contents(resource_path('js/' . $relativePath));
            $this->assertUsesOnlyFourBrandColors($content, $relativePath);
            $this->assertStringNotContainsString('backdrop-blur', $content, "[{$relativePath}] Must avoid excess backdrop-blur on content cards");
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 4: "New Message" Compose-Email Form & FormSubmit AJAX (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f4_contact_page_renders_and_delivers_canonical_studios_and_details(): void
    {
        $response = $this->get('/contact');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Contact/Index')
            ->has('studios', 3)
            ->where('studios.0.city', 'Kyoto Atelier')
            ->where('studios.0.email', 'kyoto@studiokode.design')
            ->where('studios.1.city', 'Zurich Studio')
            ->where('studios.1.email', 'zurich@studiokode.design')
            ->where('studios.2.city', 'Melbourne Office')
            ->where('studios.2.email', 'melbourne@studiokode.design')
            ->has('consultationDetails.leadTime')
            ->has('consultationDetails.minimumScale')
        );
    }

    public function test_t1_f4_node_ssr_contact_page_renders_new_message_compose_ui_contract(): void
    {
        $this->assertNodeE2ESuitePasses('contact-ui');
    }

    public function test_t1_f4_contact_page_and_compose_notifications_use_strictly_four_brand_colors(): void
    {
        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));

        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
        $this->assertStringContainsString('New Message', $contactJsx);
        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $contactJsx);
        $this->assertStringNotContainsString('/inquiries', $contactJsx);
        $this->assertDoesNotMatchRegularExpression(
            '/import\s*\{[^}]*\buseForm\b[^}]*\}\s*from\s*[\'"]@inertiajs\/react[\'"]/',
            $contactJsx,
            'Contact/Index must not import Inertia useForm'
        );
        $this->assertStringNotContainsString('site_location', $contactJsx);
        $this->assertStringNotContainsString('estimated_area', $contactJsx);
        $this->assertStringNotContainsString('budget_range', $contactJsx);
        $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $contactJsx);
    }

    public function test_t1_f4_node_mocked_fetch_submits_exact_formsubmit_endpoint_headers_and_payload(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-happy');
    }

    public function test_t1_f4_contact_compose_form_implements_loading_state_and_reset_on_success(): void
    {
        $this->assertNodeE2ESuitePasses('contact-behavior');
    }

    public function test_t1_f4_node_formsubmit_validation_accepts_valid_compose_message(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-valid');
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 5: Admin Panel Palette, Localization & Inquiry-Free UI (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f5_admin_login_page_renders_and_uses_four_color_palette(): void
    {
        $response = $this->get('/admin/login');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('Admin/Auth/Login'));

        $loginJsx = file_get_contents(resource_path('js/Pages/Admin/Auth/Login.jsx'));
        $this->assertUsesOnlyFourBrandColors($loginJsx, 'Pages/Admin/Auth/Login.jsx');
    }

    public function test_t1_f5_admin_dashboard_returns_project_only_metrics_without_inquiry_props(): void
    {
        $response = $this->actingAs($this->adminUser)->get('/admin');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard/Index')
            ->has('metrics.total_projects')
            ->has('metrics.featured_projects')
            ->has('metrics.published_projects')
            ->missing('metrics.total_inquiries')
            ->missing('metrics.new_inquiries')
            ->has('recent_projects')
            ->missing('recent_inquiries')
        );
    }

    public function test_t1_f5_admin_layout_and_dashboard_ui_omit_inquiry_nav_kpis_and_legacy_colors(): void
    {
        $adminLayout = file_get_contents(resource_path('js/Layouts/AdminLayout.jsx'));
        $adminDashboard = file_get_contents(resource_path('js/Pages/Admin/Dashboard/Index.jsx'));

        $this->assertStringNotContainsString('/admin/inquiries', $adminLayout);
        $this->assertStringNotContainsString('inquiries', strtolower($adminLayout));
        $this->assertStringNotContainsString('inquiries', strtolower($adminDashboard));

        $this->assertUsesOnlyFourBrandColors($adminLayout, 'Layouts/AdminLayout.jsx');
        $this->assertUsesOnlyFourBrandColors($adminDashboard, 'Pages/Admin/Dashboard/Index.jsx');
    }

    public function test_t1_f5_admin_projects_crud_and_gallery_pages_function_with_four_color_palette(): void
    {
        $project = Project::firstOrFail();

        $this->actingAs($this->adminUser)->get('/admin/projects')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/projects/create')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/projects/' . $project->id . '/edit')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/projects/' . $project->id . '/gallery')->assertStatus(200);

        foreach ([
            'Pages/Admin/Projects/Index.jsx',
            'Pages/Admin/Projects/Create.jsx',
            'Pages/Admin/Projects/Edit.jsx',
            'Pages/Admin/Projects/Gallery.jsx',
            'Components/Admin/ProjectGalleryManager.jsx',
        ] as $file) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('js/' . $file)), $file);
        }
    }

    public function test_t1_f5_admin_profile_page_renders_and_uses_four_color_palette(): void
    {
        $response = $this->actingAs($this->adminUser)->get('/admin/profile');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('Admin/Profile/Edit'));

        $profileJsx = file_get_contents(resource_path('js/Pages/Admin/Profile/Edit.jsx'));
        $this->assertUsesOnlyFourBrandColors($profileJsx, 'Pages/Admin/Profile/Edit.jsx');
    }

    public function test_t1_f5_indonesian_localization_dictionary_excludes_inquiry_keys(): void
    {
        $idJs = file_get_contents(resource_path('js/lib/id.js'));

        $this->assertStringContainsString('dashboard:', $idJs);
        $this->assertStringContainsString('projects:', $idJs);
        $this->assertStringContainsString('profile:', $idJs);
        $this->assertStringContainsString('total_projects:', $idJs);
        $this->assertStringContainsString('featured_projects:', $idJs);
        $this->assertStringContainsString('published_projects:', $idJs);

        $this->assertDoesNotMatchRegularExpression('/\binquiries\s*:/', $idJs);
        $this->assertStringNotContainsString('total_inquiries', $idJs);
        $this->assertStringNotContainsString('new_inquiries', $idJs);
        $this->assertStringNotContainsString('recent_inquiries', $idJs);
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 6: Legacy Inquiry Backend & Database Removal (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t1_f6_public_inquiry_and_post_contact_routes_removed(): void
    {
        $inquiriesRes = $this->post('/inquiries', [
            'name' => 'Test',
            'email' => 'test@example.com',
            'message' => 'Test',
        ]);
        $this->assertContains($inquiriesRes->status(), [404, 405]);

        $contactPostRes = $this->post('/contact', [
            'name' => 'Test',
            'email' => 'test@example.com',
            'message' => 'Test',
        ]);
        $this->assertContains($contactPostRes->status(), [404, 405]);

        $this->assertFalse(Route::has('inquiries.store'), 'inquiries.store route must be removed');
        $this->assertFalse(Route::has('contact.store'), 'contact.store route must be removed');
    }

    public function test_t1_f6_admin_inquiry_routes_removed(): void
    {
        $this->actingAs($this->adminUser)->get('/admin/inquiries')->assertStatus(404);
        $this->actingAs($this->adminUser)->get('/admin/inquiries/1')->assertStatus(404);
        $this->actingAs($this->adminUser)->put('/admin/inquiries/1', ['status' => 'contacted'])->assertStatus(404);
        $this->actingAs($this->adminUser)->delete('/admin/inquiries/1')->assertStatus(404);

        $this->assertFalse(Route::has('admin.inquiries.index'));
        $this->assertFalse(Route::has('admin.inquiries.show'));
        $this->assertFalse(Route::has('admin.inquiries.update'));
        $this->assertFalse(Route::has('admin.inquiries.destroy'));
    }

    public function test_t1_f6_inquiry_controllers_and_model_deleted(): void
    {
        $this->assertFileDoesNotExist(app_path('Models/Inquiry.php'));
        $this->assertFalse(class_exists('App\\Models\\Inquiry'));
        $this->assertFileDoesNotExist(app_path('Http/Controllers/InquiryController.php'));
        $this->assertFileDoesNotExist(app_path('Http/Controllers/Admin/InquiryController.php'));
    }

    public function test_t1_f6_inquiry_migration_factory_and_artisan_migrate_reference_removed(): void
    {
        $this->assertFalse(Schema::hasTable('inquiries'), 'inquiries database table must be removed');
        $this->assertFileDoesNotExist(database_path('factories/InquiryFactory.php'));

        $migrationMatches = glob(database_path('migrations/*inquiries*.php')) ?: [];
        $this->assertCount(0, $migrationMatches, 'No inquiries migration file may exist');

        $routesWeb = file_get_contents(base_path('routes/web.php'));
        $this->assertStringNotContainsString('create_inquiries_table', $routesWeb);
        $this->assertStringNotContainsString('InquiryController', $routesWeb);
    }

    public function test_t1_f6_admin_inquiry_inertia_pages_deleted(): void
    {
        $this->assertFileDoesNotExist(resource_path('js/Pages/Admin/Inquiries/Index.jsx'));
        $this->assertFileDoesNotExist(resource_path('js/Pages/Admin/Inquiries/Show.jsx'));
        $this->assertDirectoryDoesNotExist(resource_path('js/Pages/Admin/Inquiries'));
    }

    public function test_t1_f6_database_seeder_seeds_without_inquiry_table_or_model(): void
    {
        $seeder = file_get_contents(database_path('seeders/DatabaseSeeder.php'));
        $this->assertStringNotContainsString('Inquiry', $seeder);

        $this->seed(DatabaseSeeder::class);
        $this->assertGreaterThan(0, Project::count());
    }
}

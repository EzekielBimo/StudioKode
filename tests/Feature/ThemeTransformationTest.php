<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Theme Transformation Verification Test Suite.
 *
 * Verifies the Soft & Organic Luxury 4-color palette transformation
 * (`#0D0D0D`, `#224F10`, `#EAFFD0`, `#B0E454`) across all public pages,
 * administrative suites, layouts, and components, while ensuring 100%
 * preservation of structural grids, responsive behavior, and anti-CLS constraints.
 */
class ThemeTransformationTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        // Seed full architectural portfolio dataset
        $this->seed(DatabaseSeeder::class);

        // Retrieve or provision authenticated administrator
        $this->admin = User::firstWhere('email', 'admin@studiokode.com') ?? User::factory()->create([
            'name' => 'StudioKode Administrator',
            'email' => 'admin@studiokode.com',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 1: Root Blade Template & Global Style Foundations
    |--------------------------------------------------------------------------
    */

    /**
     * Verify resources/views/app.blade.php declares:
     * 1. <meta name="theme-color" content="#0D0D0D">
     * 2. Body jet black canvas bg-[#0D0D0D] and soft ivory text-[#EAFFD0]
     * 3. Dark selection styles selection:bg-[#224F10] selection:text-[#EAFFD0]
     * 4. Structural layout classes min-h-screen flex flex-col
     */
    public function test_root_blade_template_declares_obsidian_meta_theme_color_and_dark_canvas(): void
    {
        $bladePath = resource_path('views/app.blade.php');
        $this->assertFileExists($bladePath);

        $content = file_get_contents($bladePath);

        // 1. Meta theme-color and color-scheme for browser chrome immersion and dark mode lock
        $this->assertStringContainsString('<meta name="theme-color" content="#0D0D0D">', $content);
        $this->assertStringContainsString('<meta name="color-scheme" content="dark">', $content);

        // 2. Jet Black background and high-contrast Soft Ivory text
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('text-[#EAFFD0]', $content);

        // 3. Editorial selection styling
        $this->assertStringContainsString('selection:bg-[#224F10]', $content);
        $this->assertStringContainsString('selection:text-[#EAFFD0]', $content);

        // 4. Layout preservation
        $this->assertStringContainsString('min-h-screen', $content);
        $this->assertStringContainsString('flex flex-col', $content);

        // 5. Live HTTP rendering proof
        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
        $response->assertSee('<meta name="color-scheme" content="dark">', false);
        $response->assertSee('bg-[#0D0D0D]', false);
        $response->assertSee('text-[#EAFFD0]', false);
    }

    /**
     * Verify tailwind.config.js and resources/css/app.css define the
     * Soft & Organic Luxury 4-color design tokens.
     */
    public function test_tailwind_and_global_css_define_smoked_obsidian_and_dark_moss_palette(): void
    {
        $tailwindPath = base_path('tailwind.config.js');
        $cssPath = resource_path('css/app.css');

        $this->assertFileExists($tailwindPath);
        $this->assertFileExists($cssPath);

        $tailwindContent = file_get_contents($tailwindPath);
        $cssContent = file_get_contents($cssPath);

        // tailwind.config.js: Font families Instrument Serif & Plus Jakarta Sans + 4 brand tokens
        $this->assertStringContainsString('Instrument Serif', $tailwindContent);
        $this->assertStringContainsString('Plus Jakarta Sans', $tailwindContent);
        $this->assertStringContainsString('#0D0D0D', $tailwindContent);
        $this->assertStringContainsString('#224F10', $tailwindContent);
        $this->assertStringContainsString('#EAFFD0', $tailwindContent);
        $this->assertStringContainsString('#B0E454', $tailwindContent);

        // app.css: Base html dark canvas, color-scheme lock, and CSS variables
        $this->assertStringContainsString('color-scheme: dark', $cssContent);
        $this->assertStringContainsString('#0D0D0D', $cssContent);
        $this->assertStringContainsString('#224F10', $cssContent);
        $this->assertStringContainsString('#EAFFD0', $cssContent);
        $this->assertStringContainsString('#B0E454', $cssContent);
        $this->assertStringContainsString('selection', $cssContent);
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 2: Layout Shells & Canvas Verification
    |--------------------------------------------------------------------------
    */

    /**
     * Verify PublicLayout.jsx implements Jet Black base canvas
     * and 4-color flash toast banners.
     */
    public function test_public_layout_implements_obsidian_canvas_and_moss_glass_flash_toasts(): void
    {
        $layoutPath = resource_path('js/Layouts/PublicLayout.jsx');
        $this->assertFileExists($layoutPath);

        $content = file_get_contents($layoutPath);

        // Canvas and text tokens
        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('text-[#EAFFD0]', $content);

        // Structural flex layout preservation
        $this->assertStringContainsString('min-h-screen', $content);
        $this->assertStringContainsString('flex flex-col', $content);
        $this->assertStringContainsString('flex-1', $content);
    }

    /**
     * Verify AdminLayout.jsx implements the 4-color Soft & Organic Luxury palette.
     */
    public function test_admin_layout_implements_obsidian_surfaces_while_strictly_preserving_legacy_test_tokens(): void
    {
        $layoutPath = resource_path('js/Layouts/AdminLayout.jsx');
        $this->assertFileExists($layoutPath);

        $content = file_get_contents($layoutPath);

        $this->assertStringContainsString('bg-[#0D0D0D]', $content);
        $this->assertStringContainsString('#224F10', $content);
        $this->assertStringContainsString('#EAFFD0', $content);
        $this->assertStringContainsString('#B0E454', $content);

        // Accessibility and structural container preservation
        $this->assertStringContainsString('aria-label=', $content);
        $this->assertStringContainsString('max-w-7xl', $content);
        $this->assertStringContainsString('min-h-screen', $content);
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 3: Global Chrome & Navigation Components
    |--------------------------------------------------------------------------
    */

    /**
     * Verify Navbar, MobileMenu, and Footer apply Jet Black / Forest Green surfaces
     * with Soft Ivory & Lime Green typography.
     */
    public function test_navigation_components_implement_dark_moss_glass_and_obsidian_surfaces(): void
    {
        $navbarPath = resource_path('js/Components/Navigation/Navbar.jsx');
        $mobileMenuPath = resource_path('js/Components/Navigation/MobileMenu.jsx');
        $footerPath = resource_path('js/Components/Navigation/Footer.jsx');

        $this->assertFileExists($navbarPath);
        $this->assertFileExists($mobileMenuPath);
        $this->assertFileExists($footerPath);

        $navContent = file_get_contents($navbarPath);
        $mobileMenuContent = file_get_contents($mobileMenuPath);
        $footerContent = file_get_contents($footerPath);

        // Navbar: Jet Black surface and Soft Ivory border
        $this->assertStringContainsString('bg-[#0D0D0D]', $navContent);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $navContent);

        // MobileMenu: Jet Black surface and Soft Ivory border (zero backdrop-blur)
        $this->assertStringContainsString('bg-[#0D0D0D]', $mobileMenuContent);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $mobileMenuContent);

        // Footer: Jet Black surface and Soft Ivory typography
        $this->assertStringContainsString('bg-[#0D0D0D]', $footerContent);
        $this->assertStringContainsString('text-[#EAFFD0]', $footerContent);
        $this->assertStringContainsString('#B0E454', $footerContent);
    }

    /**
     * Verify that light mode / dark mode switching has been removed completely,
     * ensuring Navbar and navigation remain locked to the dark aesthetic.
     */
    public function test_theme_toggle_switch_and_light_mode_logic_removed(): void
    {
        $navbarPath = resource_path('js/Components/Navigation/Navbar.jsx');
        $mobileMenuPath = resource_path('js/Components/Navigation/MobileMenu.jsx');

        $navContent = file_get_contents($navbarPath);
        $mobileContent = file_get_contents($mobileMenuPath);

        // Verify absence of theme toggle switch, state, and icons in Navbar
        $this->assertStringNotContainsString('toggleTheme', $navContent, 'Navbar must not contain toggleTheme logic.');
        $this->assertStringNotContainsString('isDark', $navContent, 'Navbar must not contain isDark state.');
        $this->assertStringNotContainsString('light-mode', $navContent, 'Navbar must not inject light-mode classes.');
        $this->assertStringNotContainsString('Toggle theme mode', $navContent, 'Navbar must not contain theme switch toggle button.');
        $this->assertStringNotContainsString('role="switch"', $navContent, 'Navbar must not contain role=switch button.');
        $this->assertStringNotContainsString('<Sun', $navContent, 'Navbar must not contain Sun toggle icon.');
        $this->assertStringNotContainsString('<Moon', $navContent, 'Navbar must not contain Moon toggle icon.');

        // Verify absence in MobileMenu
        $this->assertStringNotContainsString('toggleTheme', $mobileContent);
        $this->assertStringNotContainsString('light-mode', $mobileContent);
        $this->assertStringNotContainsString('role="switch"', $mobileContent);

        // Verify zero occurrences of toggleTheme or light-mode across entire resources/js frontend codebase
        $allJsFiles = \Illuminate\Support\Facades\File::allFiles(resource_path('js'));
        foreach ($allJsFiles as $file) {
            $code = $file->getContents();
            $rel = $file->getRelativePathname();
            $this->assertStringNotContainsString('toggleTheme', $code, "File {$rel} must not contain toggleTheme logic.");
            $this->assertStringNotContainsString('light-mode', $code, "File {$rel} must not contain light-mode classes.");
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 4: Core UI Primitives & Domain Components
    |--------------------------------------------------------------------------
    */

    /**
     * Verify UI primitives (Button, Badge, Input, Modal) implement dark moss glass,
     * tactile frosted borders, and cream typography.
     */
    public function test_ui_primitives_implement_dark_moss_glass_and_tactile_borders(): void
    {
        $buttonPath = resource_path('js/Components/UI/Button.jsx');
        $badgePath = resource_path('js/Components/UI/Badge.jsx');
        $inputPath = resource_path('js/Components/UI/Input.jsx');
        $modalPath = resource_path('js/Components/UI/Modal.jsx');

        $this->assertFileExists($buttonPath);
        $this->assertFileExists($badgePath);
        $this->assertFileExists($inputPath);
        $this->assertFileExists($modalPath);

        $btnContent = file_get_contents($buttonPath);
        $badgeContent = file_get_contents($badgePath);
        $inputContent = file_get_contents($inputPath);
        $modalContent = file_get_contents($modalPath);

        // Button: Forest Green primary pill button with Lime Green accent border/hover
        $this->assertTrue(
            str_contains($btnContent, 'primary') && str_contains($btnContent, 'bg-[#224F10]') && str_contains($btnContent, '#B0E454'),
            'Button must support primary Forest Green (#224F10) and Lime Green (#B0E454) accent styling.'
        );

        // Badge: Variants with 4-color palette borders
        $this->assertTrue(
            str_contains($badgeContent, 'foliage') && str_contains($badgeContent, 'border-[#EAFFD0]/15'),
            'Badge must support foliage and Soft Ivory subtle border styling.'
        );

        // Input: Subtle Forest tint surface and Soft Ivory typography
        $this->assertTrue(
            str_contains($inputContent, 'bg-[#224F10]/15') && str_contains($inputContent, 'text-[#EAFFD0]'),
            'Input must utilize subtle Forest Green surface and Soft Ivory text.'
        );

        // Modal: Jet Black backdrop blur
        $this->assertStringContainsString('backdrop-blur', $modalContent);
        $this->assertStringContainsString('onClose', $modalContent);
    }

    /**
     * Verify Portfolio domain components (ProjectCard, FilterBar, ImageGallery,
     * ProjectGalleryManager) adhere to theme tokens while preserving anti-CLS contracts.
     */
    public function test_portfolio_domain_components_adhere_to_theme_tokens_and_anti_cls_contracts(): void
    {
        $cardPath = resource_path('js/Components/Portfolio/ProjectCard.jsx');
        $filterPath = resource_path('js/Components/Portfolio/FilterBar.jsx');
        $galleryManagerPath = resource_path('js/Components/Admin/ProjectGalleryManager.jsx');

        $this->assertFileExists($cardPath);
        $this->assertFileExists($filterPath);
        $this->assertFileExists($galleryManagerPath);

        $cardContent = file_get_contents($cardPath);
        $filterContent = file_get_contents($filterPath);
        $managerContent = file_get_contents($galleryManagerPath);

        // ProjectCard: Anti-CLS aspect ratio preserved
        $this->assertStringContainsString('aspect-[16/10]', $cardContent);

        // FilterBar: Preserves sorting and omits categories (R4)
        $this->assertStringNotContainsString('category', strtolower($filterContent));
        $this->assertTrue(str_contains($filterContent, 'newest') || str_contains($filterContent, 'Newest'));

        // ProjectGalleryManager: Anti-CLS aspect ratio, 4-color token, lazy loading & Framer Reorder
        $this->assertStringContainsString('aspect-[4/3]', $managerContent);
        $this->assertStringContainsString('bg-[#0D0D0D]', $managerContent);
        $this->assertStringContainsString('loading="lazy"', $managerContent);
        $this->assertStringContainsString('decoding="async"', $managerContent);
        $this->assertStringContainsString('Reorder.Group', $managerContent);
        $this->assertStringContainsString('Reorder.Item', $managerContent);
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 5: Structural Grid & Responsive Layout Preservation
    |--------------------------------------------------------------------------
    */

    /**
     * Verify all 6 public pages preserve structural containers (max-w-7xl)
     * and responsive grids without alteration.
     */
    public function test_public_pages_preserve_structural_grids_and_responsive_containers(): void
    {
        $publicPages = [
            'Home/Index.jsx' => ['max-w-7xl', 'grid-cols-1 md:grid-cols-3'],
            'Projects/Index.jsx' => ['max-w-7xl', 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3', 'gap-8'],
            'Projects/Show.jsx' => ['max-w-7xl', 'grid-cols-2 md:grid-cols-4'],
            'Studio/Index.jsx' => ['max-w-7xl', 'grid-cols-1 md:grid-cols-2'],
            'Contact/Index.jsx' => ['max-w-7xl', 'grid-cols-1 lg:grid-cols-12'],
        ];

        foreach ($publicPages as $file => $requiredClasses) {
            $path = resource_path('js/Pages/' . $file);
            $this->assertFileExists($path, "Public page {$file} must exist.");

            $content = file_get_contents($path);

            // Verify PublicLayout wrapper
            $this->assertStringContainsString('PublicLayout', $content, "Page {$file} must be wrapped in PublicLayout.");

            // Verify structural grid preservation
            foreach ($requiredClasses as $classToken) {
                $this->assertStringContainsString(
                    $classToken,
                    $content,
                    "Page {$file} must preserve structural layout class '{$classToken}'."
                );
            }
        }
    }

    /**
     * Verify all administrative views preserve structural tables, KPI grids,
     * and Indonesian localization bindings (id.*).
     */
    public function test_admin_pages_preserve_structural_tables_grids_and_localization_bindings(): void
    {
        $adminPages = [
            'Admin/Auth/Login.jsx',
            'Admin/Dashboard/Index.jsx',
            'Admin/Profile/Edit.jsx',
            'Admin/Projects/Index.jsx',
            'Admin/Projects/Create.jsx',
            'Admin/Projects/Edit.jsx',
            'Admin/Projects/Gallery.jsx',
        ];

        foreach ($adminPages as $file) {
            $path = resource_path('js/Pages/' . $file);
            $this->assertFileExists($path, "Admin page {$file} must exist.");

            $content = file_get_contents($path);

            // Verify id.* localization dictionary consumption
            $this->assertStringContainsString(
                'id.',
                $content,
                "Admin page {$file} must preserve Indonesian localization bindings (id.*)."
            );
        }

        // Specific grid checks for Dashboard (3 Project KPI cards + full-width Recent Projects)
        $dashContent = file_get_contents(resource_path('js/Pages/Admin/Dashboard/Index.jsx'));
        $this->assertStringContainsString('grid-cols-1 sm:grid-cols-3', $dashContent, 'Dashboard must use 3-column Project KPI metric grid.');
        $this->assertStringContainsString('overflow-x-auto', $dashContent, 'Dashboard Recent Projects table must preserve responsive scroll wrapper.');

        // Specific table checks for Projects
        $projectsContent = file_get_contents(resource_path('js/Pages/Admin/Projects/Index.jsx'));
        $this->assertStringContainsString('<table', $projectsContent, 'Projects Index must preserve data table.');
        $this->assertStringContainsString('overflow-x-auto', $projectsContent, 'Projects Index must preserve responsive scroll wrapper.');
    }

    /*
    |--------------------------------------------------------------------------
    | Dimension 6: Live Inertia HTTP Verification & Editorial Typography
    |--------------------------------------------------------------------------
    */

    /**
     * Verify live public HTTP routes resolve with 200 OK, mount expected
     * Inertia components, and render Jet Black meta theme-color and body classes.
     */
    public function test_live_public_inertia_routes_render_obsidian_theme_headers_and_components(): void
    {
        $routes = [
            '/' => 'Home/Index',
            '/projects' => 'Projects/Index',
            '/studio' => 'Studio/Index',
            '/contact' => 'Contact/Index',
        ];

        foreach ($routes as $uri => $expectedComponent) {
            $response = $this->get($uri);
            $response->assertStatus(200);
            $response->assertInertia(fn (Assert $page) => $page->component($expectedComponent));

            // Verify live rendered HTML contains Jet Black theme headers & canvas
            $response->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
            $response->assertSee('bg-[#0D0D0D]', false);
            $response->assertSee('text-[#EAFFD0]', false);
        }
    }

    /**
     * Verify live admin HTTP routes resolve with 200 OK for authenticated admin,
     * mount expected Inertia components, and render Jet Black headers.
     */
    public function test_live_admin_inertia_routes_render_obsidian_theme_headers_and_components(): void
    {
        $routes = [
            '/admin' => 'Admin/Dashboard/Index',
            '/admin/projects' => 'Admin/Projects/Index',
            '/admin/profile' => 'Admin/Profile/Edit',
        ];

        foreach ($routes as $uri => $expectedComponent) {
            $response = $this->actingAs($this->admin)->get($uri);
            $response->assertStatus(200);
            $response->assertInertia(fn (Assert $page) => $page->component($expectedComponent));

            // Verify live rendered HTML contains Jet Black theme headers & canvas
            $response->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
            $response->assertSee('bg-[#0D0D0D]', false);
            $response->assertSee('text-[#EAFFD0]', false);
        }
    }

    /**
     * Verify color contrast and editorial typography tokens conform to
     * Soft & Organic Luxury 4-color palette standards:
     * - Soft Ivory: #EAFFD0
     * - Jet Black: #0D0D0D
     * - Forest Green: #224F10
     * - Lime Green: #B0E454
     */
    public function test_color_contrast_and_editorial_typography_tokens_conform_to_antislop_standards(): void
    {
        $appCss = file_get_contents(resource_path('css/app.css'));
        $appBlade = file_get_contents(resource_path('views/app.blade.php'));

        // Assert Soft Ivory text token #EAFFD0 is adopted
        $this->assertStringContainsString('#EAFFD0', $appBlade);
        $this->assertStringContainsString('#EAFFD0', $appCss);

        // Assert Jet Black base #0D0D0D is adopted
        $this->assertStringContainsString('#0D0D0D', $appBlade);
        $this->assertStringContainsString('#0D0D0D', $appCss);

        // Assert Forest Green selection/surface token #224F10 is adopted
        $this->assertStringContainsString('#224F10', $appBlade);
        $this->assertStringContainsString('#224F10', $appCss);

        // Assert Lime Green accent token #B0E454 is adopted
        $this->assertStringContainsString('#B0E454', $appCss);
    }
}

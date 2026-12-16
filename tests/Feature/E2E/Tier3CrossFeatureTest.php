<?php

namespace Tests\Feature\E2E;

use App\Models\Project;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

class Tier3CrossFeatureTest extends E2ETestCase
{
    /**
     * Pairwise (F1, F2), (F1, F3), (F2, F3):
     * Brand tokens drive public chrome, layouts, and all public Inertia pages.
     */
    public function test_xfeat_f1_f2_f3_brand_tokens_drive_public_chrome_and_pages(): void
    {
        $css = file_get_contents(resource_path('css/app.css'));
        $tailwind = file_get_contents(base_path('tailwind.config.js'));
        $blade = file_get_contents(resource_path('views/app.blade.php'));

        $this->assertContainsRedesignTokens($css, 'app.css');
        $this->assertContainsRedesignTokens($tailwind, 'tailwind.config.js');
        $this->assertStringContainsString('--color-jet-black: #0D0D0D', $css);
        $this->assertStringContainsString('--color-forest-green: #224F10', $css);
        $this->assertStringContainsString('--color-soft-ivory: #EAFFD0', $css);
        $this->assertStringContainsString('--color-lime-green: #B0E454', $css);
        $this->assertUsesOnlyFourBrandColors($blade, 'app.blade.php');

        $project = Project::published()->firstOrFail();
        foreach ([
            '/' => 'Home/Index',
            '/projects' => 'Projects/Index',
            '/projects/' . $project->slug => 'Projects/Show',
            '/studio' => 'Studio/Index',
        ] as $uri => $component) {
            $res = $this->get($uri);
            $res->assertStatus(200);
            $res->assertInertia(fn (Assert $page) => $page->component($component));
        }

        // Flash messages propagate cleanly to PublicLayout
        $flashRes = $this->withSession(['success' => 'Saved.', 'error' => 'Notice.'])->get('/');
        $flashRes->assertStatus(200);
        $flashRes->assertInertia(fn (Assert $page) => $page
            ->where('flash.success', 'Saved.')
            ->where('flash.error', 'Notice.')
        );

        foreach ([
            'Layouts/PublicLayout.jsx',
            'Components/Navigation/Navbar.jsx',
            'Components/Navigation/MobileMenu.jsx',
            'Components/Navigation/Footer.jsx',
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
        ] as $file) {
            $content = file_get_contents(resource_path('js/' . $file));
            $this->assertUsesOnlyFourBrandColors($content, $file);
            $this->assertDoesNotMatchRegularExpression('/\bseamless(?:ly)?\b/i', $content, $file);
        }
    }

    /**
     * Pairwise (F1, F4):
     * Compose-email form and its notifications strictly follow the 4-color brand palette.
     */
    public function test_xfeat_f1_f4_compose_email_form_and_notifications_follow_4color_palette(): void
    {
        $this->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->component('Contact/Index'));

        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
        $this->assertStringContainsString('New Message', $contactJsx);
        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $contactJsx);
        $this->assertStringContainsString('border-b', $contactJsx);
        $this->assertStringContainsString('rounded-full', $contactJsx);
    }

    /**
     * Pairwise (F2, F4), (F2, F6):
     * Public navigation links to /contact and omits all legacy /inquiries or /admin/inquiries links.
     */
    public function test_xfeat_f2_f4_public_navigation_routes_to_contact_without_inquiry_links(): void
    {
        foreach ([
            'Layouts/PublicLayout.jsx',
            'Components/Navigation/Navbar.jsx',
            'Components/Navigation/MobileMenu.jsx',
            'Components/Navigation/Footer.jsx',
        ] as $file) {
            $content = file_get_contents(resource_path('js/' . $file));
            $this->assertStringNotContainsString('/inquiries', $content, "[{$file}] Must not link to /inquiries");
            $this->assertStringNotContainsString('/admin/inquiries', $content, "[{$file}] Must not link to /admin/inquiries");
        }

        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $footer = file_get_contents(resource_path('js/Components/Navigation/Footer.jsx'));
        foreach (['/', '/projects', '/studio', '/contact'] as $route) {
            $this->assertStringContainsString($route, $navbar);
            $this->assertStringContainsString($route, $footer);
        }

        $this->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contact/Index')
                ->has('studios', 1)
                ->has('consultationDetails.leadTime')
                ->has('consultationDetails.minimumScale')
            );
    }

    /**
     * Pairwise (F3, F4):
     * Studio Step 1 (Contact Us) and Home/Studio CTAs align with the Contact compose-email experience.
     */
    public function test_xfeat_f3_f4_studio_and_home_ctas_align_with_contact_compose_experience(): void
    {
        $this->get('/studio')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Studio/Index')
                ->where('conceptSteps.0.title', 'Contact Us')
            );

        $homeJsx = file_get_contents(resource_path('js/Pages/Home/Index.jsx'));
        $studioJsx = file_get_contents(resource_path('js/Pages/Studio/Index.jsx'));
        $this->assertStringContainsString('/contact', $homeJsx);
        $this->assertStringContainsString('/contact', $studioJsx);
        $this->assertStringNotContainsString('/inquiries', $homeJsx);
        $this->assertStringNotContainsString('/inquiries', $studioJsx);

        $this->assertNodeE2ESuitePasses('contact-ui');
    }

    /**
     * Pairwise (F4, F6):
     * Contact compose form uses mocked FormSubmit AJAX while legacy inquiry backend/DB is removed.
     */
    public function test_xfeat_f4_f6_contact_uses_mocked_formsubmit_ajax_while_legacy_inquiries_absent(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit');

        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $this->assertStringNotContainsString('/inquiries', $contactJsx);
        $this->assertDoesNotMatchRegularExpression(
            '/import\s*\{[^}]*\buseForm\b[^}]*\}\s*from\s*[\'"]@inertiajs\/react[\'"]/',
            $contactJsx,
            'Contact/Index must not import Inertia useForm'
        );

        $this->assertFalse(Schema::hasTable('inquiries'));
        $this->assertFalse(class_exists('App\\Models\\Inquiry'));
        $this->assertFalse(class_exists('App\\Http\\Controllers\\InquiryController'));
        $this->assertContains($this->post('/inquiries', [])->status(), [404, 405]);
        $this->assertContains($this->post('/contact', [])->status(), [404, 405]);
    }

    /**
     * Pairwise (F1, F5):
     * Admin suite shares the 4-color brand palette and 4-color notifications across all admin views.
     */
    public function test_xfeat_f1_f5_admin_suite_shares_4color_palette_and_notifications(): void
    {
        $this->get('/admin/login')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/projects')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/projects/create')->assertStatus(200);
        $this->actingAs($this->adminUser)->get('/admin/profile')->assertStatus(200);

        foreach ([
            'Layouts/AdminLayout.jsx',
            'Pages/Admin/Auth/Login.jsx',
            'Pages/Admin/Dashboard/Index.jsx',
            'Pages/Admin/Profile/Edit.jsx',
            'Pages/Admin/Projects/Index.jsx',
            'Pages/Admin/Projects/Create.jsx',
            'Pages/Admin/Projects/Edit.jsx',
            'Pages/Admin/Projects/Gallery.jsx',
            'Components/Admin/ProjectGalleryManager.jsx',
        ] as $file) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('js/' . $file)), $file);
        }
    }

    /**
     * Pairwise (F2, F5):
     * Public and Admin layouts share the #B0E454 Inertia progress indicator and 4-color flash contract.
     */
    public function test_xfeat_f2_f5_public_and_admin_layouts_share_progress_and_4color_flash_contract(): void
    {
        $appJsx = file_get_contents(resource_path('js/app.jsx'));
        $this->assertStringContainsString('#B0E454', $appJsx);

        $publicLayout = file_get_contents(resource_path('js/Layouts/PublicLayout.jsx'));
        $adminLayout = file_get_contents(resource_path('js/Layouts/AdminLayout.jsx'));
        $this->assertUsesOnlyFourBrandColors($publicLayout, 'Layouts/PublicLayout.jsx');
        $this->assertUsesOnlyFourBrandColors($adminLayout, 'Layouts/AdminLayout.jsx');

        $this->withSession(['success' => 'Public flash OK'])
            ->get('/')
            ->assertInertia(fn (Assert $page) => $page->where('flash.success', 'Public flash OK'));

        $this->actingAs($this->adminUser)
            ->withSession(['success' => 'Admin flash OK'])
            ->get('/admin')
            ->assertInertia(fn (Assert $page) => $page->where('flash.success', 'Admin flash OK'));
    }

    /**
     * Pairwise (F3, F5):
     * Admin-created & published featured project invalidates cache and appears on public pages.
     */
    public function test_xfeat_f3_f5_admin_published_project_updates_reflect_on_public_pages(): void
    {
        $this->get('/')->assertStatus(200);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $storeRes = $this->actingAs($this->adminUser)->post('/admin/projects', [
            'title' => 'Ubud Canopy Sanctuary',
            'slug' => 'ubud-canopy-sanctuary',
            'description' => 'A terraced tropical sanctuary in Ubud.',
            'location' => 'Ubud, Bali',
            'year' => 2026,
            'area_size' => '950 m²',
            'category' => Project::CATEGORY_DESIGN,
            'is_featured' => true,
            'published_at' => now()->subMinute()->toDateTimeString(),
        ]);
        $storeRes->assertRedirect('/admin/projects');

        $this->get('/')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home/Index')
                ->where('featuredProjects.0.slug', 'ubud-canopy-sanctuary')
            );

        $this->get('/projects?search=Ubud')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Index')
                ->has('projects', 1)
                ->where('projects.0.slug', 'ubud-canopy-sanctuary')
            );

        $this->get('/projects/ubud-canopy-sanctuary')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Show')
                ->where('project.title', 'Ubud Canopy Sanctuary')
            );
    }

    /**
     * Pairwise (F5, F6):
     * Admin dashboard, sidebar navigation, i18n dictionary, and routes omit all inquiry features.
     */
    public function test_xfeat_f5_f6_admin_dashboard_nav_i18n_and_build_omit_inquiries(): void
    {
        $this->actingAs($this->adminUser)
            ->get('/admin')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard/Index')
                ->has('metrics.total_projects')
                ->has('metrics.featured_projects')
                ->has('metrics.published_projects')
                ->missing('metrics.total_inquiries')
                ->missing('metrics.new_inquiries')
                ->has('recent_projects')
                ->missing('recent_inquiries')
            );

        $adminLayout = file_get_contents(resource_path('js/Layouts/AdminLayout.jsx'));
        $adminDashboard = file_get_contents(resource_path('js/Pages/Admin/Dashboard/Index.jsx'));
        $idJs = file_get_contents(resource_path('js/lib/id.js'));
        $routesWeb = file_get_contents(base_path('routes/web.php'));

        $this->assertStringNotContainsString('/admin/inquiries', $adminLayout);
        $this->assertStringNotContainsString('recent_inquiries', $adminDashboard);
        $this->assertDoesNotMatchRegularExpression('/\binquiries\s*:/', $idJs);
        $this->assertStringNotContainsString('InquiryController', $routesWeb);
        $this->assertStringNotContainsString('create_inquiries_table', $routesWeb);
        $this->assertDirectoryDoesNotExist(resource_path('js/Pages/Admin/Inquiries'));
    }

    /**
     * Pairwise (F4, F5):
     * Contact compose form operates client-side without touching Admin Dashboard/Sidebar,
     * and both Contact compose and Admin flash/auth notifications strictly follow the 4-color palette.
     */
    public function test_xfeat_f4_f5_compose_form_and_admin_panel_share_4color_notifications_without_inquiry_leak(): void
    {
        $this->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contact/Index')
                ->has('studios', 1)
                ->has('consultationDetails.leadTime')
            );

        $this->actingAs($this->adminUser)
            ->get('/admin')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard/Index')
                ->has('metrics.total_projects')
                ->has('metrics.featured_projects')
                ->has('metrics.published_projects')
                ->has('recent_projects')
                ->missing('metrics.total_inquiries')
                ->missing('metrics.new_inquiries')
                ->missing('recent_inquiries')
            );

        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $adminLayout = file_get_contents(resource_path('js/Layouts/AdminLayout.jsx'));
        $adminLogin = file_get_contents(resource_path('js/Pages/Admin/Auth/Login.jsx'));
        $idJs = file_get_contents(resource_path('js/lib/id.js'));

        $this->assertStringContainsString('formsubmit', $contactJsx, 'Contact compose form must use FormSubmit client-side');
        $this->assertStringNotContainsString('/admin/inquiries', $adminLayout);
        $this->assertDoesNotMatchRegularExpression('/\binquiries\s*:/', $idJs);
        $this->assertStringNotContainsString('total_inquiries', $idJs);
        $this->assertStringNotContainsString('new_inquiries', $idJs);
        $this->assertStringNotContainsString('recent_inquiries', $idJs);

        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
        $this->assertUsesOnlyFourBrandColors($adminLayout, 'Layouts/AdminLayout.jsx');
        $this->assertUsesOnlyFourBrandColors($adminLogin, 'Pages/Admin/Auth/Login.jsx');
    }

    /**
     * Pairwise (F1, F6), (F2, F6), (F3, F6):
     * Shell, build manifest, and route table contain zero legacy palette tokens or inquiry routes.
     */
    public function test_xfeat_f1_f2_f3_f6_no_legacy_palette_or_inquiry_routes_in_shell_and_assets(): void
    {
        $manifestPath = public_path('build/manifest.json');
        $this->assertFileExists($manifestPath);

        $rawManifest = file_get_contents($manifestPath);
        $manifest = json_decode($rawManifest, true);
        $this->assertIsArray($manifest);
        $this->assertArrayHasKey('resources/js/app.jsx', $manifest);
        $this->assertArrayHasKey('resources/css/app.css', $manifest);
        $this->assertStringNotContainsString('Admin/Inquiries', $rawManifest, 'manifest.json must not bundle Admin/Inquiries');

        foreach (['resources/js/app.jsx', 'resources/css/app.css'] as $entry) {
            $file = $manifest[$entry]['file'] ?? '';
            $this->assertNotEmpty($file);
            $this->assertFileExists(public_path('build/' . $file));
        }

        $routeNames = collect(Route::getRoutes())->map(fn ($r) => $r->getName())->filter()->values()->all();
        foreach ($routeNames as $name) {
            $this->assertStringNotContainsString('inquiries', $name);
            $this->assertNotSame('contact.store', $name);
        }
    }

    /**
     * Preserved Cross-Feature 1: FilterBar Search × Category Filter × Numeric Sort combined interaction.
     */
    public function test_xfeat_search_category_and_sort_combined_filtering(): void
    {
        $response = $this->get('/projects?category=design&search=Kyoto&sort=area_desc');
        $response->assertStatus(200);

        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('activeCategory', 'design')
            ->where('filters.search', 'Kyoto')
            ->where('filters.sort', 'area_desc')
            ->has('projects', fn (Assert $projects) => $projects
                ->each(fn (Assert $p) => $p
                    ->where('category', Project::CATEGORY_DESIGN)
                    ->etc()
                )
            )
        );
    }

    /**
     * Preserved Cross-Feature 2: Home featured projects all resolve to active Project Show routes.
     */
    public function test_xfeat_home_featured_projects_resolve_to_project_show_routes(): void
    {
        $this->get('/')->assertStatus(200);

        $featured = Project::published()
            ->orderByDesc('is_featured')
            ->orderByDesc('year')
            ->orderByDesc('id')
            ->take(3)
            ->get();

        $this->assertNotEmpty($featured);

        foreach ($featured as $proj) {
            $this->get('/projects/' . $proj->slug)
                ->assertStatus(200)
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Projects/Show')
                    ->where('project.slug', $proj->slug)
                    ->where('project.title', $proj->title)
                );
        }
    }

    /**
     * Preserved Cross-Feature 3: Projects Index collection items match Projects Show canonical attributes.
     */
    public function test_xfeat_projects_index_and_show_prop_consistency(): void
    {
        $this->get('/projects')->assertStatus(200);

        $projects = Project::published()->get();

        foreach ($projects as $project) {
            $this->get('/projects/' . $project->slug)
                ->assertStatus(200)
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Projects/Show')
                    ->where('project.id', $project->id)
                    ->where('project.slug', $project->slug)
                    ->where('project.title', $project->title)
                    ->where('project.location', $project->location)
                    ->where('project.year', $project->year)
                    ->where('project.area_size', $project->area_size)
                );
        }
    }

    /**
     * Preserved Cross-Feature 4: Typography tokens Instrument Serif & Plus Jakarta Sans across Blade, Tailwind, and CSS.
     */
    public function test_xfeat_typography_token_coexistence_across_views(): void
    {
        $blade = file_get_contents(resource_path('views/app.blade.php'));
        $tailwind = file_get_contents(base_path('tailwind.config.js'));
        $css = file_get_contents(resource_path('css/app.css'));

        $this->assertStringContainsString('Instrument+Serif', $blade);
        $this->assertStringContainsString('Plus+Jakarta+Sans', $blade);
        $this->assertStringContainsString('Instrument Serif', $tailwind);
        $this->assertStringContainsString('Plus Jakarta Sans', $tailwind);
        $this->assertStringContainsString('Instrument Serif', $css);
        $this->assertStringContainsString('Plus Jakarta Sans', $css);
    }

    /**
     * Preserved Cross-Feature 5: Home featured projects cache coherence.
     */
    public function test_xfeat_home_featured_projects_cache_coherence(): void
    {
        Cache::forget('home.featured_projects');

        $this->get('/')->assertStatus(200);
        $this->assertTrue(Cache::has('home.featured_projects'));
        $this->assertCount(3, Cache::get('home.featured_projects'));

        Cache::forget('home.featured_projects');
        $this->get('/')->assertStatus(200);
        $this->assertTrue(Cache::has('home.featured_projects'));
    }

    /**
     * Preserved Cross-Feature 6: Projects Show related projects strictly excludes current project ID.
     */
    public function test_xfeat_related_projects_strictly_excludes_current_project(): void
    {
        $projects = Project::published()->get();
        $this->assertGreaterThan(1, $projects->count());

        foreach ($projects as $project) {
            $this->get('/projects/' . $project->slug)
                ->assertStatus(200)
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Projects/Show')
                    ->where('project.id', $project->id)
                    ->has('relatedProjects', fn (Assert $related) => $related
                        ->each(fn (Assert $item) => $item
                            ->where('id', fn ($id) => $id !== $project->id)
                            ->etc()
                        )
                    )
                );
        }
    }
}

<?php

namespace Tests\Feature\E2E;

use App\Models\Project;
use App\Models\ProjectImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

class Tier4RealWorldScenariosTest extends E2ETestCase
{
    /**
     * Scenario 1: Prospective Client Portfolio-to-Compose-Email Journey.
     * Flow: / -> /projects?category=design&search=Kyoto -> /projects/{slug} -> /studio -> /contact -> mocked FormSubmit.
     */
    public function test_scenario_1_prospective_client_portfolio_to_compose_email_journey(): void
    {
        // 1. Landing on Home
        $this->get('/')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home/Index')
                ->has('featuredProjects', 3)
                ->has('statistics', 4)
            );

        // 2. Filtering & searching Portfolio
        $this->get('/projects?category=design&search=Kyoto')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Index')
                ->where('activeCategory', 'design')
                ->has('projects', 1)
                ->where('projects.0.slug', 'moss-stone-sanctuary')
            );

        // 3. Viewing Project Detail
        $this->get('/projects/moss-stone-sanctuary')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Show')
                ->where('project.slug', 'moss-stone-sanctuary')
                ->has('images')
                ->has('relatedProjects', fn (Assert $related) => $related
                    ->each(fn (Assert $item) => $item
                        ->where('slug', fn ($slug) => $slug !== 'moss-stone-sanctuary')
                        ->etc()
                    )
                )
            );

        // 4. Inspecting Studio Methodology (Step 1: Contact Us)
        $this->get('/studio')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Studio/Index')
                ->where('conceptSteps.0.title', 'Contact Us')
            );

        // 5. Navigating to Contact page
        $this->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contact/Index')
                ->has('studios', 3)
                ->has('consultationDetails.leadTime')
            );

        // 6. Executing mocked-fetch FormSubmit compose flow (strictly isolated, zero live HTTP calls)
        $this->assertNodeE2ESuitePasses('scenario1');

        // 7. Verify Contact UI loading/reset wiring and absence of legacy DB table
        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $this->assertStringContainsString('sendComposeMessage', $contactJsx);
        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
        $this->assertFalse(Schema::hasTable('inquiries'));
    }

    /**
     * Scenario 2: Client Validation Error & FormSubmit Failure Recovery Journey.
     * Flow: /contact -> invalid inputs rejected (0 fetch) -> transient 503 preserves payload -> retry succeeds.
     */
    public function test_scenario_2_client_validation_and_formsubmit_failure_recovery_journey(): void
    {
        $this->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->component('Contact/Index'));

        $this->assertNodeE2ESuitePasses('scenario2');

        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));
        $this->assertStringContainsString('validateComposeMessage', $contactJsx);
        $this->assertStringContainsString('sendComposeMessage', $contactJsx);
        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
    }

    /**
     * Scenario 3: Admin Login, Dashboard, Project Creation, Gallery Upload/Reorder & Public Visibility.
     */
    public function test_scenario_3_admin_login_dashboard_project_gallery_lifecycle_to_public(): void
    {
        Storage::fake('public');

        // 1. Admin login
        $loginRes = $this->post('/admin/login', [
            'email' => $this->adminUser->email,
            'password' => 'password',
        ]);
        $loginRes->assertRedirect('/admin');
        $this->assertAuthenticatedAs($this->adminUser);

        // 2. Dashboard renders project-only metrics (zero inquiries)
        $this->get('/admin')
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

        // 3. Create & publish featured project
        $createRes = $this->post('/admin/projects', [
            'title' => 'Kyoto Pavilion Retreat',
            'slug' => 'kyoto-pavilion-retreat',
            'description' => 'Contemplative cedar pavilion nestled among moss terraces.',
            'location' => 'Kyoto, Japan',
            'year' => 2026,
            'area_size' => '720 m²',
            'category' => Project::CATEGORY_DESIGN,
            'is_featured' => true,
            'published_at' => now()->subMinute()->toDateTimeString(),
        ]);
        $createRes->assertRedirect('/admin/projects');
        $createRes->assertSessionHas('success');

        $project = Project::where('slug', 'kyoto-pavilion-retreat')->firstOrFail();

        // 4. Upload 2 gallery images and reorder them
        $uploadRes = $this->post('/admin/projects/' . $project->id . '/images', [
            'images' => [
                UploadedFile::fake()->image('garden1.jpg'),
                UploadedFile::fake()->image('garden2.jpg'),
            ],
            'captions' => ['First Garden View', 'Second Garden View'],
        ]);
        $uploadRes->assertRedirect();
        $uploadRes->assertSessionHas('success');

        $images = ProjectImage::where('project_id', $project->id)->orderBy('sort_order')->get();
        $this->assertCount(2, $images);

        $reversedIds = [$images[1]->id, $images[0]->id];
        $reorderRes = $this->post('/admin/projects/' . $project->id . '/images/reorder', [
            'image_ids' => $reversedIds,
        ]);
        $reorderRes->assertRedirect();
        $reorderRes->assertSessionHas('success');

        // 5. Verify public visibility & reordered gallery order
        $this->get('/projects/kyoto-pavilion-retreat')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Show')
                ->where('project.title', 'Kyoto Pavilion Retreat')
                ->has('images', 2)
                ->where('images.0.id', $images[1]->id)
                ->where('images.1.id', $images[0]->id)
            );

        $this->get('/projects?search=Pavilion+Retreat')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Index')
                ->has('projects', 1)
                ->where('projects.0.slug', 'kyoto-pavilion-retreat')
            );

        $this->get('/')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home/Index')
                ->where('featuredProjects.0.slug', 'kyoto-pavilion-retreat')
            );

        // 6. Logout
        $logoutRes = $this->post('/admin/logout');
        $logoutRes->assertRedirect();
        $this->assertGuest();
    }

    /**
     * Scenario 4: Studio-Wide 4-Color Palette, Anti-Slop, WCAG 2.1 Contrast & Build Manifest Audit.
     */
    public function test_scenario_4_studio_wide_4color_antislop_contrast_and_manifest_audit(): void
    {
        $project = Project::published()->firstOrFail();

        foreach ([
            '/' => 'Home/Index',
            '/projects' => 'Projects/Index',
            '/projects/' . $project->slug => 'Projects/Show',
            '/studio' => 'Studio/Index',
            '/contact' => 'Contact/Index',
            '/admin/login' => 'Admin/Auth/Login',
        ] as $route => $component) {
            $res = $this->get($route);
            $res->assertStatus(200);
            $res->assertInertia(fn (Assert $page) => $page->component($component));
            $res->assertSee('<meta name="color-scheme" content="dark">', false);
            $res->assertSee('<meta name="theme-color" content="#0D0D0D">', false);
            $res->assertSee('Instrument+Serif', false);
        }

        foreach ([
            '/admin' => 'Admin/Dashboard/Index',
            '/admin/projects' => 'Admin/Projects/Index',
            '/admin/profile' => 'Admin/Profile/Edit',
        ] as $route => $component) {
            $this->actingAs($this->adminUser)
                ->get($route)
                ->assertStatus(200)
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }

        // Static 4-color audit across every JSX, CSS, Tailwind, and Blade file
        $this->assertUsesOnlyFourBrandColors(file_get_contents(base_path('tailwind.config.js')), 'tailwind.config.js');
        $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('css/app.css')), 'resources/css/app.css');
        $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('views/app.blade.php')), 'resources/views/app.blade.php');

        $jsxFiles = $this->allJsxFiles();
        $this->assertNotEmpty($jsxFiles);
        foreach ($jsxFiles as $path) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents($path), $path);
        }

        // Public pages must keep max-w-7xl responsive container
        foreach ([
            'Home/Index.jsx',
            'Projects/Index.jsx',
            'Projects/Show.jsx',
            'Studio/Index.jsx',
            'Contact/Index.jsx',
        ] as $publicPage) {
            $this->assertStringContainsString('max-w-7xl', file_get_contents(resource_path('js/Pages/' . $publicPage)), $publicPage);
        }

        // Build manifest valid & inquiry-free
        $rawManifest = file_get_contents(public_path('build/manifest.json'));
        $manifest = json_decode($rawManifest, true);
        $this->assertIsArray($manifest);
        $this->assertStringNotContainsString('Admin/Inquiries', $rawManifest);
        foreach (['resources/js/app.jsx', 'resources/css/app.css'] as $entry) {
            $this->assertArrayHasKey($entry, $manifest);
            $this->assertFileExists(public_path('build/' . $manifest[$entry]['file']));
        }

        // WCAG 2.1 contrast audit on 4-color brand palette
        $this->assertNodeE2ESuitePasses('contrast');
    }

    /**
     * Scenario 5: Legacy Inquiry Endpoint Removal & Guest/Auth Security Regression.
     */
    public function test_scenario_5_legacy_endpoint_removal_and_security_regression(): void
    {
        $this->assertContains($this->post('/inquiries', ['email' => 'a@b.com'])->status(), [404, 405]);
        $this->assertContains($this->get('/inquiries')->status(), [404, 405]);
        $this->assertContains($this->post('/contact', ['email' => 'a@b.com'])->status(), [404, 405]);

        foreach (['get', 'post', 'put', 'delete'] as $method) {
            $target = $method === 'get' ? '/admin/inquiries' : '/admin/inquiries/1';
            $this->assertContains($this->{$method}($target)->status(), [404, 405]);
            $this->assertContains($this->actingAs($this->adminUser)->{$method}($target)->status(), [404, 405]);
        }

        // Guest access to active protected admin endpoints must redirect to /admin/login
        auth()->logout();
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/projects')->assertRedirect('/admin/login');
        $this->post('/admin/projects', [])->assertRedirect('/admin/login');
        $this->get('/admin/profile')->assertRedirect('/admin/login');
        $this->put('/admin/profile', [])->assertRedirect('/admin/login');

        $this->assertFalse(Schema::hasTable('inquiries'));
        $this->assertFalse(class_exists('App\\Models\\Inquiry'));
    }

    /**
     * Scenario 6: Mobile Viewport Traversal & Canonical Data Preservation Regression Guard.
     */
    public function test_scenario_6_mobile_viewport_and_data_preservation_regression(): void
    {
        $mobileHeaders = [
            'User-Agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
        ];

        // 1. Mobile Safari traversal across all public pages (zero /inquiries submission)
        $this->withHeaders($mobileHeaders)
            ->get('/')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home/Index')
                ->where('statistics.0.value', '15+')
                ->where('statistics.0.label', 'Years Experience')
                ->where('statistics.1.value', '48+')
                ->where('statistics.1.label', 'Curated Sanctuaries')
                ->where('statistics.2.value', '12')
                ->where('statistics.2.label', 'Design Accolades')
                ->where('statistics.3.value', '100%')
                ->where('statistics.3.label', 'Ecological Integrity')
                ->where('philosophyHighlights.0.title', 'Topographical Symbiosis')
                ->where('philosophyHighlights.1.title', 'Botanical Longevity')
                ->where('philosophyHighlights.2.title', 'Tactile Materiality')
            );

        $this->withHeaders($mobileHeaders)->get('/projects')->assertStatus(200);

        $this->withHeaders($mobileHeaders)
            ->get('/studio')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Studio/Index')
                ->where('studio.name', 'Kode Landscape Studio')
                ->where('studio.founded', 2025)
                ->where('studio.location', 'Bali, Indonesia')
                ->where('conceptSteps.0.title', 'Contact Us')
                ->where('conceptSteps.1.title', 'Project Meeting & Site Assessment')
                ->where('conceptSteps.2.title', 'Moodboard & Landscape Concept')
                ->where('conceptSteps.3.title', 'Project Collaboration Agreement')
                ->where('conceptSteps.4.title', 'Design & Build')
            );

        $this->withHeaders($mobileHeaders)
            ->get('/contact')
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Contact/Index')
                ->where('studios.0.city', 'Kyoto Atelier')
                ->where('studios.0.email', 'kyoto@studiokode.design')
                ->where('studios.1.city', 'Zurich Studio')
                ->where('studios.1.email', 'zurich@studiokode.design')
                ->where('studios.2.city', 'Melbourne Office')
                ->where('studios.2.email', 'melbourne@studiokode.design')
                ->has('consultationDetails.leadTime')
                ->has('consultationDetails.minimumScale')
            );

        $this->assertGreaterThanOrEqual(6, Project::published()->count(), 'All canonical seeded projects must be preserved');
    }
}

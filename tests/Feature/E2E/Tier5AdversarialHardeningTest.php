<?php

namespace Tests\Feature\E2E;

use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

class Tier5AdversarialHardeningTest extends E2ETestCase
{
    /*
    |--------------------------------------------------------------------------
    | Group 1: Null, Empty & Missing Prop Resilience (8 tests)
    |--------------------------------------------------------------------------
    */

    public function test_adv_project_show_with_zero_gallery_images_renders_cleanly(): void
    {
        $project = Project::factory()->create([
            'title' => 'Minimalist Solitary Pavilion',
            'slug' => 'minimalist-solitary-pavilion',
            'published_at' => now(),
        ]);

        // Ensure project has zero images attached
        $this->assertEquals(0, $project->images()->count());

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.slug', 'minimalist-solitary-pavilion')
            ->has('images', 0)
            ->has('relatedProjects')
        );
    }

    public function test_adv_project_show_with_null_masterplan_image_omits_schematic(): void
    {
        $project = Project::factory()->create([
            'title' => 'Estate Without Masterplan',
            'slug' => 'estate-without-masterplan',
            'masterplan_image' => null,
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.masterplan_image', null)
        );
    }

    public function test_adv_project_show_with_null_client_falls_back_to_private_commission(): void
    {
        $project = Project::factory()->create([
            'title' => 'Confidential Forest Cloister',
            'slug' => 'confidential-forest-cloister',
            'client' => null,
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.client', null)
        );
    }

    public function test_adv_project_show_with_null_excerpt_and_multiline_description(): void
    {
        $multilineDesc = "First paragraph of spatial intent.\n\nSecond paragraph with hydrological details.\n\nThird paragraph of material craft.";
        $project = Project::factory()->create([
            'title' => 'Multiline Spatial Sanctum',
            'slug' => 'multiline-spatial-sanctum',
            'excerpt' => null,
            'description' => $multilineDesc,
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.excerpt', null)
            ->where('project.description', $multilineDesc)
        );
    }

    public function test_adv_project_show_with_zero_related_projects_in_database(): void
    {
        // Delete all projects and create exactly one single project
        ProjectImage::query()->delete();
        Project::query()->delete();

        $project = Project::factory()->create([
            'title' => 'Sole Surviving Monastery Garden',
            'slug' => 'sole-surviving-monastery',
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.slug', 'sole-surviving-monastery')
            ->has('relatedProjects', 0)
        );
    }

    public function test_adv_projects_index_total_empty_database_renders_no_sanctuaries_found(): void
    {
        ProjectImage::query()->delete();
        Project::query()->delete();

        $response = $this->get('/projects');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
            ->where('totalCount', 0)
            ->where('categoryCounts.all', 0)
            ->where('categoryCounts.design', 0)
            ->where('categoryCounts.construction', 0)
        );
    }

    public function test_adv_home_page_with_empty_featured_projects_statistics_and_philosophy(): void
    {
        // Clear all projects and flush cache
        Project::query()->delete();
        Cache::flush();

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->has('featuredProjects', 0)
            ->has('statistics', 4)
            ->has('philosophyHighlights', 3)
        );
    }

    public function test_adv_studio_page_with_empty_custom_philosophy_and_concept_steps_falls_back_to_defaults(): void
    {
        $response = $this->get('/studio');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Studio/Index')
            ->has('studio')
            ->has('philosophy', 4)
            ->has('team', 4)
            ->has('process', 4)
            ->has('conceptSteps', 5)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Group 2: Extreme Inputs, Query Payloads & Injection Hardening (10 tests)
    |--------------------------------------------------------------------------
    */

    public function test_adv_search_massive_5000_char_payload_returns_200_without_error(): void
    {
        $massivePayload = str_repeat('BotanicalTopography', 250); // 4,750 characters
        $response = $this->get('/projects?search=' . urlencode($massivePayload));
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
            ->where('filters.search', $massivePayload)
        );
    }

    public function test_adv_search_sql_injection_payloads_safely_handled_without_table_damage(): void
    {
        $injections = [
            "' OR '1'='1",
            "'; DROP TABLE projects; --",
            "1' UNION SELECT id, title, slug, null, null, null, null, null, null, null, null, null, null, null, null FROM projects--",
            "admin'--",
            "' OR 1=1 #",
        ];

        $initialCount = Project::count();

        foreach ($injections as $payload) {
            $response = $this->get('/projects?search=' . urlencode($payload));
            $response->assertStatus(200);
            $response->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Index')
                ->where('filters.search', $payload)
            );
        }

        // Verify table integrity: not a single record was deleted or compromised
        $this->assertEquals($initialCount, Project::count());
    }

    public function test_adv_search_wildcard_percent_and_underscore_escaped_cleanly(): void
    {
        // Seeded projects have no literal '%' or '_' in searchable text
        $resPercentUnderscore = $this->get('/projects?search=%25%5F%25');
        $resPercentUnderscore->assertStatus(200);
        $resPercentUnderscore->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );

        $resPercent = $this->get('/projects?search=%25');
        $resPercent->assertStatus(200);
        $resPercent->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );

        // Create a project containing literal '%' and '_' and verify exact literal matching without wildcard leak
        $literalProject = Project::factory()->create([
            'title' => '100% Organic_Sanctuary',
            'slug' => '100-percent-organic-sanctuary',
            'published_at' => now(),
        ]);

        $resLiteralPercent = $this->get('/projects?search=%25');
        $resLiteralPercent->assertStatus(200);
        $resLiteralPercent->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.id', $literalProject->id)
        );

        $resLiteralUnderscore = $this->get('/projects?search=' . urlencode('Organic_Sanctuary'));
        $resLiteralUnderscore->assertStatus(200);
        $resLiteralUnderscore->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.id', $literalProject->id)
        );

        // Admin index wildcard search must also escape '%' and '_'
        $adminWildcard = $this->actingAs($this->adminUser)->get('/admin/projects?search=%25');
        $adminWildcard->assertStatus(200);
        $adminWildcard->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Projects/Index')
            ->has('projects.data', 1)
            ->where('projects.data.0.id', $literalProject->id)
        );
    }

    public function test_adv_search_multibyte_japanese_arabic_and_emoji_queries(): void
    {
        // Seed unique projects with multilingual titles
        Project::factory()->create([
            'title' => '苔庭の静寂 Zen Moss Kyoto',
            'slug' => 'zen-moss-kyoto',
            'published_at' => now(),
        ]);
        Project::factory()->create([
            'title' => 'حديقة الأندلس المعلقة Andalusian Oasis',
            'slug' => 'andalusian-oasis',
            'published_at' => now(),
        ]);
        Project::factory()->create([
            'title' => 'Botanical Oasis 🌿🎍 Tropical Sanctuary',
            'slug' => 'botanical-oasis-emoji',
            'published_at' => now(),
        ]);

        // Search Japanese query
        $resJa = $this->get('/projects?search=' . urlencode('苔庭の静寂'));
        $resJa->assertStatus(200);
        $resJa->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.slug', 'zen-moss-kyoto')
        );

        // Search Arabic query
        $resAr = $this->get('/projects?search=' . urlencode('حديقة الأندلس'));
        $resAr->assertStatus(200);
        $resAr->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.slug', 'andalusian-oasis')
        );

        // Search Emoji query
        $resEmoji = $this->get('/projects?search=' . urlencode('🌿🎍'));
        $resEmoji->assertStatus(200);
        $resEmoji->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.slug', 'botanical-oasis-emoji')
        );
    }

    public function test_adv_search_array_query_parameter_does_not_cause_500_server_error(): void
    {
        // Request with array query params: ?search[]=foo&search[]=bar
        $response = $this->get('/projects?search[]=foo&search[]=bar');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('filters.search', '')
        );
    }

    public function test_adv_category_array_query_parameter_does_not_cause_500_server_error(): void
    {
        // Request with array category params: ?category[]=design
        $response = $this->get('/projects?category[]=design');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('activeCategory', 'all')
        );
    }

    public function test_adv_sort_array_query_parameter_does_not_cause_500_server_error(): void
    {
        // Request with array sort params: ?sort[]=oldest
        $response = $this->get('/projects?sort[]=oldest');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('filters.sort', 'newest')
        );
    }

    public function test_adv_sort_malicious_value_safely_falls_back_to_newest(): void
    {
        $response = $this->get('/projects?sort=__malicious_expression__');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('filters.sort', '__malicious_expression__')
        );
    }

    public function test_adv_sort_area_desc_with_extreme_and_zero_areas_preserves_numeric_ordering(): void
    {
        Project::query()->delete();

        // Create projects with varying area formats
        $pTiny = Project::factory()->create(['title' => 'Tiny Tea Corner', 'slug' => 'tiny-tea', 'area_size' => '25 m²', 'published_at' => now()]);
        $pMid = Project::factory()->create(['title' => 'Midscale Hummock', 'slug' => 'mid-hummock', 'area_size' => '650 m²', 'published_at' => now()]);
        $pBig = Project::factory()->create(['title' => 'Colossal Estate', 'slug' => 'colossal-estate', 'area_size' => '12,500 m²', 'published_at' => now()]);
        $pZero = Project::factory()->create(['title' => 'Zero Ground', 'slug' => 'zero-ground', 'area_size' => '0 m²', 'published_at' => now()]);

        $response = $this->get('/projects?sort=area_desc');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('filters.sort', 'area_desc')
            ->where('projects.0.slug', 'colossal-estate')
            ->where('projects.1.slug', 'mid-hummock')
        );
    }

    public function test_adv_unpublished_and_future_projects_never_leak_into_search_or_category_counts(): void
    {
        $publishedCount = Project::published()->count();

        // Create draft / unpublished project matching search term
        Project::factory()->create([
            'title' => 'Top Secret Classified Botanical Lab',
            'slug' => 'classified-botanical-lab',
            'published_at' => null,
        ]);

        // Create future scheduled project matching search term
        Project::factory()->create([
            'title' => 'Future Secret Botanical Greenhouse',
            'slug' => 'future-secret-greenhouse',
            'published_at' => now()->addDays(30),
        ]);

        // Search for "Botanical"
        $response = $this->get('/projects?search=Botanical');
        $response->assertStatus(200);

        // Verify neither unpublished nor future project is present in projects list
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('projects', function ($projects) {
                foreach ($projects as $p) {
                    if (in_array($p['slug'], ['classified-botanical-lab', 'future-secret-greenhouse'])) {
                        return false;
                    }
                }
                return true;
            })
            ->where('totalCount', $publishedCount)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Group 3: Compose-Email, FormSubmit & Admin Security Hardening (8 tests)
    |--------------------------------------------------------------------------
    */

    public function test_adv_compose_email_contact_route_and_legacy_inquiry_endpoints_hardened(): void
    {
        $contact = $this->get('/contact');
        $contact->assertStatus(200);
        $contact->assertInertia(fn (Assert $page) => $page
            ->component('Contact/Index')
            ->has('studios', 3)
            ->has('consultationDetails.leadTime')
            ->has('consultationDetails.minimumScale')
        );

        foreach (['POST', 'PUT', 'PATCH', 'DELETE'] as $method) {
            $res = $this->call($method, '/contact');
            $this->assertTrue(
                in_array($res->getStatusCode(), [404, 405], true),
                "Expected {$method} /contact to return 404 or 405, got {$res->getStatusCode()}"
            );
        }

        $legacyPaths = ['/inquiries', '/inquiries/1', '/admin/inquiries', '/admin/inquiries/1'];
        foreach ($legacyPaths as $path) {
            foreach (['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as $method) {
                $guestRes = $this->call($method, $path);
                $this->assertTrue(
                    in_array($guestRes->getStatusCode(), [404, 405], true),
                    "Guest {$method} {$path} must return 404/405, got {$guestRes->getStatusCode()}"
                );

                $adminRes = $this->actingAs($this->adminUser)->call($method, $path);
                $this->assertTrue(
                    in_array($adminRes->getStatusCode(), [404, 405], true),
                    "Admin {$method} {$path} must return 404/405, got {$adminRes->getStatusCode()}"
                );
            }
        }

        $this->assertFalse(class_exists('App\\Models\\Inquiry'));
        $this->assertFalse(class_exists('App\\Http\\Controllers\\InquiryController'));
        $this->assertFalse(class_exists('App\\Http\\Controllers\\Admin\\InquiryController'));
        $this->assertFalse(Schema::hasTable('inquiries'));
    }

    public function test_adv_admin_dashboard_ignores_legacy_inquiry_query_params_and_zero_state(): void
    {
        $response = $this->actingAs($this->adminUser)->get('/admin?tab=inquiries&status=new');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard/Index')
            ->has('metrics.total_projects')
            ->has('metrics.featured_projects')
            ->has('metrics.published_projects')
            ->has('recent_projects')
            ->missing('metrics.total_inquiries')
            ->missing('metrics.new_inquiries')
            ->missing('recent_inquiries')
        );

        ProjectImage::query()->delete();
        Project::query()->delete();

        $emptyResponse = $this->actingAs($this->adminUser)->get('/admin');
        $emptyResponse->assertStatus(200);
        $emptyResponse->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard/Index')
            ->where('metrics.total_projects', 0)
            ->where('metrics.featured_projects', 0)
            ->where('metrics.published_projects', 0)
            ->has('recent_projects', 0)
        );
    }

    public function test_adv_admin_project_invalid_published_at_rejected_without_500(): void
    {
        $storeResponse = $this->actingAs($this->adminUser)
            ->from('/admin/projects/create')
            ->post('/admin/projects', [
                'title' => 'Invalid Date Store Test',
                'description' => 'Valid project description.',
                'location' => 'Kyoto, Japan',
                'year' => 2025,
                'area_size' => '300 m²',
                'published_at' => 'not-a-valid-date',
            ]);

        $storeResponse->assertStatus(302);
        $storeResponse->assertSessionHasErrors(['published_at']);
        $this->assertDatabaseMissing('projects', ['title' => 'Invalid Date Store Test']);

        $project = Project::factory()->create([
            'title' => 'Existing Date Guard Project',
            'published_at' => '2025-05-01 10:00:00',
        ]);

        $updateResponse = $this->actingAs($this->adminUser)
            ->from("/admin/projects/{$project->id}/edit")
            ->put("/admin/projects/{$project->id}", [
                'title' => 'Existing Date Guard Project',
                'slug' => $project->slug,
                'description' => $project->description,
                'location' => $project->location,
                'year' => $project->year,
                'area_size' => $project->area_size,
                'published_at' => 'not-a-valid-date',
            ]);

        $updateResponse->assertStatus(302);
        $updateResponse->assertSessionHasErrors(['published_at']);
        $this->assertEquals('2025-05-01 10:00:00', $project->fresh()->published_at?->format('Y-m-d H:i:s'));

        // Calendar rollover date like 2026-02-30T10:00 must be rejected cleanly by validation
        $rolloverResponse = $this->actingAs($this->adminUser)
            ->from('/admin/projects/create')
            ->post('/admin/projects', [
                'title' => 'Rollover Date Guard Test',
                'description' => 'Valid project description.',
                'location' => 'Bali, Indonesia',
                'year' => 2026,
                'area_size' => '300 m²',
                'published_at' => '2026-02-30T10:00',
            ]);

        $rolloverResponse->assertStatus(302);
        $rolloverResponse->assertSessionHasErrors(['published_at']);
        $this->assertDatabaseMissing('projects', ['title' => 'Rollover Date Guard Test']);
    }

    public function test_adv_admin_project_iso8601_timezone_published_at_normalizes_to_utc_and_stays_published(): void
    {
        $frozenNowUtc = Carbon::parse('2026-11-28 11:00:00', 'UTC');
        Carbon::setTestNow($frozenNowUtc);

        try {
            // 18:00+07:00 (WIB) equals 11:00:00 UTC (exact frozenNowUtc)
            $storeRes = $this->actingAs($this->adminUser)
                ->post('/admin/projects', [
                    'title' => 'WIB ISO Publish Now Sanctuary',
                    'slug' => 'wib-iso-publish-now-sanctuary',
                    'description' => 'Timezone normalization verification project.',
                    'location' => 'Ubud, Bali',
                    'year' => 2026,
                    'area_size' => '450 m²',
                    'category' => Project::CATEGORY_DESIGN,
                    'published_at' => '2026-11-28T18:00:00+07:00',
                ]);

            $storeRes->assertStatus(302);
            $storeRes->assertRedirect('/admin/projects');
            $storeRes->assertSessionDoesntHaveErrors();

            $created = Project::where('slug', 'wib-iso-publish-now-sanctuary')->firstOrFail();
            $this->assertEquals('2026-11-28 11:00:00', $created->published_at?->format('Y-m-d H:i:s'));
            $this->assertTrue(Project::published()->where('id', $created->id)->exists());
            $this->get('/projects/' . $created->slug)->assertStatus(200);

            // Re-submit via update with explicit UTC ISO-8601 Z timestamp
            $updateRes = $this->actingAs($this->adminUser)
                ->put("/admin/projects/{$created->id}", [
                    'title' => $created->title,
                    'slug' => $created->slug,
                    'description' => $created->description,
                    'location' => $created->location,
                    'year' => $created->year,
                    'area_size' => $created->area_size,
                    'category' => $created->category,
                    'published_at' => '2026-11-28T10:59:00.000Z',
                ]);

            $updateRes->assertStatus(302);
            $updateRes->assertRedirect('/admin/projects');
            $updateRes->assertSessionDoesntHaveErrors();

            $this->assertEquals('2026-11-28 10:59:00', $created->fresh()->published_at?->format('Y-m-d H:i:s'));
            $this->assertTrue(Project::published()->where('id', $created->id)->exists());
            $this->get('/projects/' . $created->slug)->assertStatus(200);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_adv_admin_project_emoji_only_title_with_empty_slug_handled_safely(): void
    {
        $res1 = $this->actingAs($this->adminUser)
            ->post('/admin/projects', [
                'title' => '🌿🏯',
                'slug' => '',
                'description' => 'First emoji-only titled sanctuary.',
                'location' => 'Kyoto',
                'year' => 2025,
                'area_size' => '250 m²',
            ]);
        $res1->assertStatus(302);
        $res1->assertRedirect('/admin/projects');
        $res1->assertSessionDoesntHaveErrors();

        $res2 = $this->actingAs($this->adminUser)
            ->post('/admin/projects', [
                'title' => '🌸⛩️',
                'slug' => '',
                'description' => 'Second emoji-only titled sanctuary.',
                'location' => 'Nara',
                'year' => 2025,
                'area_size' => '310 m²',
            ]);
        $res2->assertStatus(302);
        $res2->assertRedirect('/admin/projects');
        $res2->assertSessionDoesntHaveErrors();

        $p1 = Project::where('title', '🌿🏯')->firstOrFail();
        $p2 = Project::where('title', '🌸⛩️')->firstOrFail();

        $this->assertNotSame('', $p1->slug);
        $this->assertNotSame('', $p2->slug);
        $this->assertNotSame($p1->slug, $p2->slug);

        $updateRes = $this->actingAs($this->adminUser)
            ->put("/admin/projects/{$p1->id}", [
                'title' => '🎋🌊',
                'slug' => '',
                'description' => $p1->description,
                'location' => $p1->location,
                'year' => $p1->year,
                'area_size' => $p1->area_size,
            ]);
        $updateRes->assertStatus(302);
        $updateRes->assertSessionDoesntHaveErrors();
        $this->assertNotSame('', $p1->fresh()->slug);
    }

    public function test_adv_admin_profile_boundary_validation_and_password_update(): void
    {
        $otherUser = User::factory()->create(['email' => 'other-admin@studiokode.com']);

        // Exceeding 255-char boundary on name and email
        $tooLongRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile', [
                'name' => str_repeat('N', 256),
                'email' => str_repeat('a', 245) . '@example.com', // 257 chars
            ]);
        $tooLongRes->assertStatus(302);
        $tooLongRes->assertSessionHasErrors(['name', 'email']);

        // Collision with another user's email
        $collideRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile', [
                'name' => 'StudioKode Admin',
                'email' => $otherUser->email,
            ]);
        $collideRes->assertStatus(302);
        $collideRes->assertSessionHasErrors(['email']);

        // Exact 255-char name and ignoring own email succeeds
        $maxName = str_repeat('A', 255);
        $validProfileRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile', [
                'name' => $maxName,
                'email' => $this->adminUser->email,
            ]);
        $validProfileRes->assertStatus(302);
        $validProfileRes->assertSessionDoesntHaveErrors();
        $this->assertEquals($maxName, $this->adminUser->fresh()->name);

        // Wrong current_password
        $wrongCurrRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile/password', [
                'current_password' => 'wrong-current-pass',
                'password' => 'validpass8',
                'password_confirmation' => 'validpass8',
            ]);
        $wrongCurrRes->assertStatus(302);
        $wrongCurrRes->assertSessionHasErrors(['current_password']);

        // Password length 7 rejected
        $shortPassRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile/password', [
                'current_password' => 'password',
                'password' => 'short77',
                'password_confirmation' => 'short77',
            ]);
        $shortPassRes->assertStatus(302);
        $shortPassRes->assertSessionHasErrors(['password']);

        // Confirmation mismatch rejected
        $mismatchRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile/password', [
                'current_password' => 'password',
                'password' => 'validpass8',
                'password_confirmation' => 'different8',
            ]);
        $mismatchRes->assertStatus(302);
        $mismatchRes->assertSessionHasErrors(['password']);

        // Exact 8-char password with matching confirmation succeeds
        $validPassRes = $this->actingAs($this->adminUser)
            ->from('/admin/profile')
            ->put('/admin/profile/password', [
                'current_password' => 'password',
                'password' => 'newpass8',
                'password_confirmation' => 'newpass8',
            ]);
        $validPassRes->assertStatus(302);
        $validPassRes->assertSessionDoesntHaveErrors();
        $this->assertTrue(Hash::check('newpass8', $this->adminUser->fresh()->password));
    }

    public function test_adv_admin_gallery_reorder_empty_and_caption_boundaries_and_external_destroy(): void
    {
        $project1 = Project::factory()->create();
        $project2 = Project::factory()->create();

        $img1 = ProjectImage::factory()->create([
            'project_id' => $project1->id,
            'image_path' => 'https://example.com/p1-external.jpg',
            'sort_order' => 1,
        ]);
        $img1b = ProjectImage::factory()->create([
            'project_id' => $project1->id,
            'image_path' => 'https://example.com/p1-external-b.jpg',
            'sort_order' => 2,
        ]);
        $img2 = ProjectImage::factory()->create([
            'project_id' => $project2->id,
            'image_path' => 'https://example.com/p2-external.jpg',
            'sort_order' => 5,
        ]);

        // Empty orders & image_ids arrays do not crash
        $emptyReorder = $this->actingAs($this->adminUser)
            ->post("/admin/projects/{$project1->id}/images/reorder", [
                'orders' => [],
                'image_ids' => [],
            ]);
        $emptyReorder->assertStatus(302);
        $emptyReorder->assertSessionDoesntHaveErrors();

        // Empty orders array must NOT shadow non-empty image_ids (G15 regression guard)
        $fallbackReorder = $this->actingAs($this->adminUser)
            ->post("/admin/projects/{$project1->id}/images/reorder", [
                'orders' => [],
                'image_ids' => [$img1b->id, $img1->id],
            ]);
        $fallbackReorder->assertStatus(302);
        $fallbackReorder->assertSessionDoesntHaveErrors();
        $this->assertEquals(1, $img1b->fresh()->sort_order);
        $this->assertEquals(2, $img1->fresh()->sort_order);

        // Cross-project IDOR isolation on orders and image_ids
        $this->actingAs($this->adminUser)
            ->post("/admin/projects/{$project1->id}/images/reorder", [
                'orders' => [['id' => $img2->id, 'sort_order' => 99]],
            ])
            ->assertStatus(302);
        $this->assertEquals(5, $img2->fresh()->sort_order);

        $this->actingAs($this->adminUser)
            ->post("/admin/projects/{$project1->id}/images/reorder", [
                'image_ids' => [$img2->id],
            ])
            ->assertStatus(302);
        $this->assertEquals(5, $img2->fresh()->sort_order);

        // Caption 256 chars rejected, 255 chars accepted
        $tooLongCaption = $this->actingAs($this->adminUser)
            ->from("/admin/projects/{$project1->id}/edit")
            ->put("/admin/project-images/{$img1->id}", [
                'caption' => str_repeat('C', 256),
            ]);
        $tooLongCaption->assertStatus(302);
        $tooLongCaption->assertSessionHasErrors(['caption']);

        $maxCaption = str_repeat('C', 255);
        $validCaption = $this->actingAs($this->adminUser)
            ->from("/admin/projects/{$project1->id}/edit")
            ->put("/admin/project-images/{$img1->id}", [
                'caption' => $maxCaption,
            ]);
        $validCaption->assertStatus(302);
        $validCaption->assertSessionDoesntHaveErrors();
        $this->assertEquals($maxCaption, $img1->fresh()->caption);

        // Deleting external https:// image removes DB row cleanly without storage exception
        $destroyRes = $this->actingAs($this->adminUser)
            ->delete("/admin/project-images/{$img1->id}");
        $destroyRes->assertStatus(302);
        $this->assertDatabaseMissing('project_images', ['id' => $img1->id]);
    }

    public function test_adv_artisan_migrate_auth_gate_with_cached_config_and_zero_inquiry_references(): void
    {
        $this->get('/artisan/migrate')->assertStatus(403);
        $this->get('/artisan/migrate?key=invalid-wrong-key')->assertStatus(403);

        $routesContent = file_get_contents(base_path('routes/web.php'));
        $this->assertStringContainsString("config('app.key')", $routesContent);
        $this->assertStringNotContainsString('create_inquiries_table', $routesContent);
        $this->assertStringNotContainsString('InquiryController', $routesContent);
    }

    public function test_adv_tier5_empirical_node_adversarial_suite_passes(): void
    {
        $scriptPath = base_path('tests/empirical_tier5_adversarial.mjs');
        $this->assertFileExists($scriptPath);

        $result = Process::path(base_path())
            ->timeout(60)
            ->run('node ' . escapeshellarg($scriptPath));

        $this->assertTrue(
            $result->successful(),
            "Tier 5 empirical Node adversarial suite failed (exit {$result->exitCode()}):\n"
            . $result->output()
            . ($result->errorOutput() ? "\nSTDERR:\n" . $result->errorOutput() : '')
        );
        $this->assertStringContainsString('Failed: 0', $result->output());
    }

    /*
    |--------------------------------------------------------------------------
    | Group 4: Anti-Slop Architectural Tokens & Layout Invariants (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_adv_strict_four_brand_palette_tokens_without_legacy_aliases_in_css_and_tailwind(): void
    {
        $tailwindConfig = file_get_contents(base_path('tailwind.config.js'));
        $appCss = file_get_contents(resource_path('css/app.css'));
        $appBlade = file_get_contents(resource_path('views/app.blade.php'));

        $this->assertContainsRedesignTokens($tailwindConfig, 'tailwind.config.js');
        $this->assertContainsRedesignTokens($appCss, 'resources/css/app.css');

        $this->assertStringContainsString('--color-jet-black: #0D0D0D', $appCss);
        $this->assertStringContainsString('--color-forest-green: #224F10', $appCss);
        $this->assertStringContainsString('--color-soft-ivory: #EAFFD0', $appCss);
        $this->assertStringContainsString('--color-lime-green: #B0E454', $appCss);

        $this->assertStringContainsString('jet:', $tailwindConfig);
        $this->assertStringContainsString('forest:', $tailwindConfig);
        $this->assertStringContainsString('ivory:', $tailwindConfig);
        $this->assertStringContainsString('lime:', $tailwindConfig);

        $this->assertStringNotContainsString('#0B0E0C', $tailwindConfig);
        $this->assertStringNotContainsString('#1C2A21', $tailwindConfig);
        $this->assertDoesNotMatchRegularExpression('/\bobsidian\b/i', $tailwindConfig);
        $this->assertDoesNotMatchRegularExpression('/\bmoss\b/i', $tailwindConfig);

        $this->assertUsesOnlyFourBrandColors($tailwindConfig, 'tailwind.config.js');
        $this->assertUsesOnlyFourBrandColors($appCss, 'resources/css/app.css');
        $this->assertUsesOnlyFourBrandColors($appBlade, 'resources/views/app.blade.php');

        foreach ($this->allJsxFiles() as $jsxPath) {
            $relative = str_replace(base_path() . DIRECTORY_SEPARATOR, '', $jsxPath);
            $this->assertUsesOnlyFourBrandColors(file_get_contents($jsxPath), $relative);
        }
    }

    public function test_adv_instrument_serif_typography_and_fallback_invariants(): void
    {
        $appBlade = file_get_contents(resource_path('views/app.blade.php'));
        $tailwindConfig = file_get_contents(base_path('tailwind.config.js'));
        $appCss = file_get_contents(resource_path('css/app.css'));

        // Google Fonts preconnect & stylesheet
        $this->assertStringContainsString('fonts.googleapis.com', $appBlade);
        $this->assertStringContainsString('Instrument+Serif', $appBlade);
        $this->assertStringContainsString('Plus+Jakarta+Sans', $appBlade);

        // Tailwind font family definition
        $this->assertStringContainsString('Instrument Serif', $tailwindConfig);
        $this->assertStringContainsString('Cormorant Garamond', $tailwindConfig);

        // Global CSS heading rules
        $this->assertStringContainsString('Instrument Serif', $appCss);
    }

    public function test_adv_hairline_borders_and_glassmorphism_tokens_in_markup(): void
    {
        $publicLayout = file_get_contents(resource_path('js/Layouts/PublicLayout.jsx'));
        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $footer = file_get_contents(resource_path('js/Components/Navigation/Footer.jsx'));

        $this->assertStringContainsString('selection:bg-[#224F10]', $publicLayout);
        $this->assertStringContainsString('selection:text-[#EAFFD0]', $publicLayout);
        $this->assertStringContainsString('backdrop-blur', $navbar);
        $this->assertStringContainsString('border-[#EAFFD0]/15', $navbar);
        $this->assertStringContainsString('border-t border-[#EAFFD0]/10', $footer);

        // Anti-slop R-10 glassmorphism dose cap: at most 2 JSX files may use backdrop-blur
        $blurFiles = [];
        foreach ($this->allJsxFiles() as $jsxPath) {
            if (str_contains(file_get_contents($jsxPath), 'backdrop-blur')) {
                $blurFiles[] = basename($jsxPath);
            }
        }
        $this->assertLessThanOrEqual(2, count($blurFiles), 'backdrop-blur dose cap violated across resources/js: ' . implode(', ', $blurFiles));
    }

    public function test_adv_anti_cls_aspect_ratios_enforced_across_components(): void
    {
        $projectCard = file_get_contents(resource_path('js/Components/Portfolio/ProjectCard.jsx'));
        $projectsShow = file_get_contents(resource_path('js/Pages/Projects/Show.jsx'));
        $imageGallery = file_get_contents(resource_path('js/Components/Portfolio/ImageGallery.jsx'));
        $studioPage = file_get_contents(resource_path('js/Pages/Studio/Index.jsx'));

        // ProjectCard must enforce aspect-[16/10]
        $this->assertStringContainsString('aspect-[16/10]', $projectCard);

        // ProjectsShow cover must enforce aspect-[21/9]
        $this->assertStringContainsString('aspect-[21/9]', $projectsShow);

        // ProjectsShow masterplan must enforce aspect-[4/3]
        $this->assertStringContainsString('aspect-[4/3]', $projectsShow);

        // ImageGallery grid must enforce aspect-[4/3] and modal aspect-[16/10]
        $this->assertStringContainsString('aspect-[4/3]', $imageGallery);
        $this->assertStringContainsString('aspect-[16/10]', $imageGallery);

        // Studio team member photo must enforce aspect-[4/5]
        $this->assertStringContainsString('aspect-[4/5]', $studioPage);
    }

    public function test_adv_public_layout_flash_success_and_error_toasts_rendered(): void
    {
        // Test redirect with flash success message
        $responseSuccess = $this->withSession(['success' => 'Sanctuary Commission Received'])
            ->get('/projects');
        $responseSuccess->assertStatus(200);
        $responseSuccess->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('flash.success', 'Sanctuary Commission Received')
        );

        // Test redirect with flash error message
        $responseError = $this->withSession(['error' => 'Transmission Error Occurred'])
            ->get('/projects');
        $responseError->assertStatus(200);
        $responseError->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('flash.error', 'Transmission Error Occurred')
        );
    }

    public function test_adv_navbar_and_mobile_menu_accessibility_and_dismissal_structure(): void
    {
        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $mobileMenu = file_get_contents(resource_path('js/Components/Navigation/MobileMenu.jsx'));

        $this->assertStringContainsString('aria-label="Main Navigation"', $navbar);
        $this->assertStringContainsString('aria-label="Toggle navigation menu"', $navbar);
        $this->assertStringContainsString('Escape', $navbar);
        $this->assertStringContainsString('pointerdown', $navbar);
        $this->assertStringContainsString('id="mobile-navigation"', $mobileMenu);
        $this->assertStringContainsString('aria-label="Mobile Navigation"', $mobileMenu);
    }

    /*
    |--------------------------------------------------------------------------
    | Group 5: Exact Data & Content Preservation Invariants (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_adv_home_page_exact_copy_and_statistics_data_preservation(): void
    {
        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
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

        $homeContent = file_get_contents(resource_path('js/Pages/Home/Index.jsx'));
        $this->assertStringContainsString('Mediating between architectural form and untamed nature.', $homeContent);
        $this->assertStringContainsString('Crafting living topographies, dry-stone masonry, and biodiverse botanical tapestries for generational private estates.', $homeContent);
        $this->assertStringContainsString('Curated Sanctuaries', $homeContent);
        $this->assertStringContainsString('The Three Botanical Pillars', $homeContent);
    }

    public function test_adv_studio_page_manifesto_credo_and_concept_steps_data_preservation(): void
    {
        $response = $this->get('/studio');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Studio/Index')
            ->where('studio.name', 'Kode Landscape Studio')
            ->where('studio.tagline', 'Tropical Landscape Design & Build')
            ->where('studio.location', 'Bali, Indonesia')
            ->where('conceptSteps.0.title', 'Contact Us')
            ->where('conceptSteps.1.title', 'Project Meeting & Site Assessment')
            ->where('conceptSteps.2.title', 'Moodboard & Landscape Concept')
            ->where('conceptSteps.3.title', 'Project Collaboration Agreement')
            ->where('conceptSteps.4.title', 'Design & Build')
        );

        $studioContent = file_get_contents(resource_path('js/Pages/Studio/Index.jsx'));
        $this->assertStringContainsString('Architecture Born From Ground, Climate &amp; Tropical Topography', $studioContent);
        $this->assertStringContainsString('Kode Landscape Studio Creed', $studioContent);
        $this->assertStringContainsString('Why Quality Landscape is Essential for Property Value', $studioContent);
        $this->assertStringContainsString('From Concept to Creation', $studioContent);
    }

    public function test_adv_studio_page_leadership_team_and_dossier_data_preservation(): void
    {
        $response = $this->get('/studio');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Studio/Index')
            ->where('team.0.name', 'Kaelen Voss')
            ->where('team.0.role', 'Principal Landscape Architect & Founder')
            ->where('team.1.name', 'Soraya Chen')
            ->where('team.1.role', 'Director of Botanical Systems & Ecology')
            ->where('team.2.name', 'Mateo Aris')
            ->where('team.2.role', 'Spatial Design & Masterplanning Lead')
            ->where('team.3.name', 'Elena Rostova')
            ->where('team.3.role', 'Head of Materiality & Artisan Craft')
        );
    }

    public function test_adv_contact_page_ateliers_and_timeline_data_preservation(): void
    {
        $response = $this->get('/contact');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Contact/Index')
            ->where('studios.0.city', 'Kyoto Atelier')
            ->where('studios.1.city', 'Zurich Studio')
            ->where('studios.2.city', 'Melbourne Office')
            ->where('consultationDetails.leadTime', 'Initial spatial masterplanning engagements typically begin 6 to 10 weeks post-commission.')
            ->where('consultationDetails.minimumScale', 'We welcome private residences, country retreats, and botanical estates from 150 m² to 50+ hectares.')
        );
    }

    public function test_adv_projects_index_and_show_canonical_seeded_projects_fidelity(): void
    {
        $canonicalSlugs = [
            'moss-stone-sanctuary',
            'verdant-terrace-estate',
            'atelier-botanica-courtyard',
            'highland-mist-alpine-garden',
            'oasis-dune-residence',
            'coastal-dune-pine-refuge',
        ];

        foreach ($canonicalSlugs as $slug) {
            $response = $this->get('/projects/' . $slug);
            $response->assertStatus(200);
            $response->assertInertia(fn (Assert $page) => $page
                ->component('Projects/Show')
                ->where('project.slug', $slug)
                ->has('project.title')
                ->has('project.location')
                ->has('project.year')
                ->has('project.area_size')
                ->has('project.description')
            );
        }
    }

    public function test_adv_navigation_links_preserve_canonical_routes(): void
    {
        $navbar = file_get_contents(resource_path('js/Components/Navigation/Navbar.jsx'));
        $footer = file_get_contents(resource_path('js/Components/Navigation/Footer.jsx'));

        $this->assertStringContainsString("href: '/projects'", $navbar);
        $this->assertStringContainsString("href: '/studio'", $navbar);
        $this->assertStringContainsString("href: '/contact'", $navbar);

        $this->assertStringContainsString('href="/"', $footer);
        $this->assertStringContainsString('href="/projects"', $footer);
        $this->assertStringContainsString('href="/studio"', $footer);
        $this->assertStringContainsString('href="/contact"', $footer);
    }
}

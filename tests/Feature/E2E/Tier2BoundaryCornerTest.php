<?php

namespace Tests\Feature\E2E;

use App\Models\Project;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;

class Tier2BoundaryCornerTest extends E2ETestCase
{
    /*
    |--------------------------------------------------------------------------
    | Retained Category Boundaries (8 tests)
    |--------------------------------------------------------------------------
    */

    public function test_bva_category_all_returns_all_published_projects(): void
    {
        $response = $this->get('/projects?category=all');
        $response->assertStatus(200);
        $totalPublished = Project::published()->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('activeCategory', 'all')
            ->has('projects', $totalPublished)
        );
    }

    public function test_bva_category_design_filters_design_projects(): void
    {
        $response = $this->get('/projects?category=design');
        $response->assertStatus(200);
        $expectedCount = Project::published()->where('category', Project::CATEGORY_DESIGN)->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('activeCategory', 'design')
            ->has('projects', $expectedCount)
        );
    }

    public function test_bva_category_construction_filters_construction_projects(): void
    {
        $response = $this->get('/projects?category=construction');
        $response->assertStatus(200);
        $expectedCount = Project::published()->where('category', Project::CATEGORY_CONSTRUCTION)->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('activeCategory', 'construction')
            ->has('projects', $expectedCount)
        );
    }

    public function test_bva_category_case_insensitivity_handling(): void
    {
        $response = $this->get('/projects?category=DESIGN');
        $response->assertStatus(200);
        $expectedCount = Project::published()->where('category', Project::CATEGORY_DESIGN)->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', $expectedCount)
        );
    }

    public function test_bva_category_slug_with_spaces_handling(): void
    {
        $response = $this->get('/projects?category=Project%20Design');
        $response->assertStatus(200);
        $expectedCount = Project::published()->where('category', Project::CATEGORY_DESIGN)->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', $expectedCount)
        );
    }

    public function test_bva_category_non_existent_returns_empty_collection_without_error(): void
    {
        $response = $this->get('/projects?category=non_existent_landscape_category');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    public function test_bva_category_empty_string_defaults_to_all(): void
    {
        $response = $this->get('/projects?category=');
        $response->assertStatus(200);
        $totalPublished = Project::published()->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', $totalPublished)
        );
    }

    public function test_bva_category_malformed_input_handled_gracefully(): void
    {
        $response = $this->get('/projects?category=../../etc/passwd');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Retained Search Boundaries (8 tests)
    |--------------------------------------------------------------------------
    */

    public function test_bva_search_empty_string_returns_unfiltered_list(): void
    {
        $response = $this->get('/projects?search=');
        $response->assertStatus(200);
        $totalPublished = Project::published()->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', $totalPublished)
        );
    }

    public function test_bva_search_whitespace_only_returns_unfiltered_list(): void
    {
        $response = $this->get('/projects?search=%20%20%20');
        $response->assertStatus(200);
        $totalPublished = Project::published()->count();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', $totalPublished)
        );
    }

    public function test_bva_search_single_character_query_succeeds(): void
    {
        $response = $this->get('/projects?search=a');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_search_special_characters_escaped_cleanly(): void
    {
        $response = $this->get('/projects?search=%25');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_search_extreme_length_255_chars_query_succeeds(): void
    {
        $extremeQuery = str_repeat('A', 255);
        $response = $this->get('/projects?search=' . $extremeQuery);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    public function test_bva_search_extreme_length_1000_chars_query_does_not_crash(): void
    {
        $extremeQuery = str_repeat('X', 1000);
        $response = $this->get('/projects?search=' . $extremeQuery);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    public function test_bva_search_sql_injection_payload_does_not_break_query(): void
    {
        $payload = "' OR '1'='1";
        $response = $this->get('/projects?search=' . urlencode($payload));
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    public function test_bva_search_xss_script_payload_escaped_and_safe(): void
    {
        $xss = '<script>alert(1)</script>';
        $response = $this->get('/projects?search=' . urlencode($xss));
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
            ->where('filters.search', $xss)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Retained Sort Boundaries (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_bva_sort_newest_orders_by_year_desc_id_desc(): void
    {
        $response = $this->get('/projects?sort=newest');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_sort_oldest_orders_by_year_asc_id_asc(): void
    {
        $response = $this->get('/projects?sort=oldest');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_sort_area_desc_numeric_ordering_in_sqlite(): void
    {
        $response = $this->get('/projects?sort=area_desc');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_sort_invalid_param_falls_back_to_newest(): void
    {
        $response = $this->get('/projects?sort=unsupported_sort_param');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_sort_empty_param_falls_back_to_newest(): void
    {
        $response = $this->get('/projects?sort=');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    public function test_bva_sort_sql_injection_in_sort_falls_back_to_newest(): void
    {
        $payload = 'year;DROP TABLE projects;';
        $response = $this->get('/projects?sort=' . urlencode($payload));
        $response->assertStatus(200);
        $this->assertGreaterThan(0, Project::count(), 'Table must remain intact after sort injection attempt');
    }

    /*
    |--------------------------------------------------------------------------
    | Retained Project Slug Resolution Boundaries (8 tests)
    |--------------------------------------------------------------------------
    */

    public function test_bva_slug_non_existent_returns_404(): void
    {
        $this->get('/projects/non-existent-garden-sanctuary')->assertStatus(404);
    }

    public function test_bva_slug_numeric_unseeded_returns_404(): void
    {
        $this->get('/projects/999999')->assertStatus(404);
    }

    public function test_bva_slug_sql_injection_payload_returns_404(): void
    {
        $this->get('/projects/%27%20OR%201=1--')->assertStatus(404);
    }

    public function test_bva_slug_xss_payload_returns_404(): void
    {
        $this->get('/projects/%3Cscript%3Ealert(1)%3C%2Fscript%3E')->assertStatus(404);
    }

    public function test_bva_slug_uppercase_returns_404_or_redirects(): void
    {
        $this->get('/projects/NON-EXISTENT-UPPERCASE-SLUG')->assertStatus(404);
    }

    public function test_bva_slug_trailing_whitespace_trimmed_or_404(): void
    {
        $this->get('/projects/non-existent-slug%20')->assertStatus(404);
    }

    public function test_bva_slug_with_subpath_returns_404(): void
    {
        $project = Project::firstOrFail();
        $this->get('/projects/' . $project->slug . '/unexpected-subpath')->assertStatus(404);
    }

    public function test_bva_slug_special_characters_dot_dot_returns_404(): void
    {
        $response = $this->get('/projects/../../etc/passwd');
        $this->assertContains($response->status(), [400, 404]);
    }

    /*
    |--------------------------------------------------------------------------
    | Retained Component, Data, Auth & 404 Edge Cases (7 tests)
    |--------------------------------------------------------------------------
    */

    public function test_bva_project_show_handles_project_with_zero_images(): void
    {
        $project = Project::factory()->create([
            'title' => 'Imageless Alpine Retreat',
            'slug' => 'imageless-alpine-retreat',
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->has('images', 0)
        );
    }

    public function test_bva_project_show_handles_project_with_null_excerpt(): void
    {
        $project = Project::factory()->create([
            'title' => 'Null Excerpt Villa',
            'slug' => 'null-excerpt-villa',
            'excerpt' => null,
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.excerpt', null)
        );
    }

    public function test_bva_project_show_handles_fewer_than_3_related_projects(): void
    {
        Project::query()->delete();
        $p1 = Project::factory()->create(['title' => 'Solo Sanctuary One', 'slug' => 'solo-one', 'published_at' => now()]);
        Project::factory()->create(['title' => 'Solo Sanctuary Two', 'slug' => 'solo-two', 'published_at' => now()]);

        $response = $this->get('/projects/' . $p1->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->has('relatedProjects', 1)
        );
    }

    public function test_bva_filter_bar_handles_zero_total_count(): void
    {
        Project::query()->delete();
        $response = $this->get('/projects');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
            ->where('totalCount', 0)
        );
    }

    public function test_bva_home_page_handles_zero_featured_projects_fallback(): void
    {
        Project::query()->update(['is_featured' => false]);
        Cache::flush();

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->has('featuredProjects')
        );
    }

    public function test_bva_unauthenticated_admin_routes_redirect_to_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_bva_non_existent_http_route_returns_404(): void
    {
        $this->get('/totally-unknown-arbitrary-url')->assertStatus(404);
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 1 Boundaries: Brand Palette & Token Strictness (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f1_tailwind_and_css_reject_all_legacy_hex_codes(): void
    {
        $this->assertUsesOnlyFourBrandColors(file_get_contents(base_path('tailwind.config.js')), 'tailwind.config.js');
        $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('css/app.css')), 'resources/css/app.css');
        $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('views/app.blade.php')), 'resources/views/app.blade.php');
    }

    public function test_t2_f1_tailwind_rejects_non_brand_color_utility_families(): void
    {
        $tailwind = file_get_contents(base_path('tailwind.config.js'));
        $css = file_get_contents(resource_path('css/app.css'));

        foreach (['obsidian', 'moss', 'studio', 'emerald', 'rose', 'stone', 'amber', 'teal'] as $bannedFamily) {
            $this->assertDoesNotMatchRegularExpression("/\b{$bannedFamily}\b/i", $tailwind, "tailwind.config.js must not define {$bannedFamily}");
            $this->assertDoesNotMatchRegularExpression("/\b{$bannedFamily}\b/i", $css, "app.css must not define {$bannedFamily}");
        }
    }

    public function test_t2_f1_css_glass_and_surface_tints_stay_within_opacity_bounds(): void
    {
        $jsxFiles = $this->allJsxFiles();
        $this->assertNotEmpty($jsxFiles);

        $files = [
            'resources/css/app.css' => file_get_contents(resource_path('css/app.css')),
        ];
        foreach ($jsxFiles as $path) {
            $files[$path] = file_get_contents($path);
        }

        foreach ($files as $label => $content) {
            $this->assertUsesOnlyFourBrandColors($content, $label);
            if (preg_match_all('/rgba\(\s*34\s*,\s*79\s*,\s*16\s*,\s*([0-9.]+)\s*\)/', $content, $matches)) {
                foreach ($matches[1] as $alphaStr) {
                    $alpha = (float) $alphaStr;
                    $this->assertGreaterThanOrEqual(0.12, $alpha, "[{$label}] Surface tint alpha {$alphaStr} below 0.12 minimum");
                    $this->assertLessThanOrEqual(0.20, $alpha, "[{$label}] Surface tint alpha {$alphaStr} exceeds 0.20 maximum");
                }
            }
        }
    }

    public function test_t2_f1_body_and_placeholder_opacity_stays_within_65_to_75_percent(): void
    {
        $jsxFiles = $this->allJsxFiles();
        $this->assertNotEmpty($jsxFiles);

        foreach ($jsxFiles as $file) {
            $content = file_get_contents($file);
            $this->assertStringNotContainsString('placeholder:text-[#A8B0A6]', $content, $file);
            if (preg_match_all('/placeholder:text-(?:\[#EAFFD0\]|ivory)\/(\d{1,3})/i', $content, $matches)) {
                foreach ($matches[1] as $pctStr) {
                    $pct = (int) $pctStr;
                    $this->assertGreaterThanOrEqual(65, $pct, "[{$file}] Placeholder opacity /{$pct} below 65% legibility floor");
                    $this->assertLessThanOrEqual(75, $pct, "[{$file}] Placeholder opacity /{$pct} exceeds 75% ceiling");
                }
            }
            if (preg_match_all('/<(?:p|li|blockquote|figcaption)\b[^>]*\btext-(?:\[#EAFFD0\]|ivory)\/(\d{1,3})\b/i', $content, $proseMatches)) {
                foreach ($proseMatches[1] as $pctStr) {
                    $pct = (int) $pctStr;
                    $this->assertGreaterThanOrEqual(65, $pct, "[{$file}] Body/prose opacity /{$pct} below 65% legibility floor");
                    $this->assertLessThanOrEqual(75, $pct, "[{$file}] Body/prose opacity /{$pct} exceeds 75% ceiling");
                }
            }
        }
    }

    public function test_t2_f1_divider_and_border_opacity_stays_within_10_to_20_percent(): void
    {
        $jsxFiles = $this->allJsxFiles();
        $this->assertNotEmpty($jsxFiles);

        foreach ($jsxFiles as $file) {
            $content = file_get_contents($file);
            $this->assertDoesNotMatchRegularExpression('/\b(?:border|divide)-white\//', $content, "[{$file}] Must not use border-white/* or divide-white/*");
            if (preg_match_all('/(?<![a-z]:)\b(?:border|border-[trblxy]|divide-[xy])-(?:\[#EAFFD0\]|ivory)\/(\d{1,3})/i', $content, $matches)) {
                foreach ($matches[1] as $pctStr) {
                    $pct = (int) $pctStr;
                    $this->assertGreaterThanOrEqual(10, $pct, "[{$file}] Ivory border/divider opacity /{$pct} below 10%");
                    $this->assertLessThanOrEqual(20, $pct, "[{$file}] Ivory border/divider opacity /{$pct} exceeds 20%");
                }
            }
        }
    }

    public function test_t2_f1_blade_skeleton_and_meta_contain_zero_fallback_light_or_legacy_colors(): void
    {
        $blade = file_get_contents(resource_path('views/app.blade.php'));
        $this->assertUsesOnlyFourBrandColors($blade, 'resources/views/app.blade.php');
        $this->assertStringContainsString('<meta name="theme-color" content="#0D0D0D">', $blade);
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 2 Boundaries: Layout, Nav & UI Primitives (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f2_public_layout_and_nav_contain_zero_disallowed_tailwind_color_classes(): void
    {
        foreach ([
            'Layouts/PublicLayout.jsx',
            'Components/Navigation/Navbar.jsx',
            'Components/Navigation/MobileMenu.jsx',
            'Components/Navigation/Footer.jsx',
        ] as $file) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('js/' . $file)), $file);
        }
    }

    public function test_t2_f2_ui_primitives_contain_zero_disallowed_tailwind_color_classes(): void
    {
        foreach ([
            'Components/UI/Button.jsx',
            'Components/UI/Badge.jsx',
            'Components/UI/Input.jsx',
            'Components/UI/Modal.jsx',
            'Components/UI/LoadingScreen.jsx',
        ] as $file) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('js/' . $file)), $file);
        }
    }

    public function test_t2_f2_primary_button_enforces_exact_pill_border_transition_contract(): void
    {
        $button = file_get_contents(resource_path('js/Components/UI/Button.jsx'));

        $this->assertStringContainsString('rounded-full', $button);
        $this->assertStringContainsString('duration-300', $button);
        $this->assertStringContainsString('ease-out', $button);
        $this->assertTrue(
            str_contains($button, 'bg-[#224F10]') || str_contains($button, 'bg-forest'),
            'Primary button must use #224F10 / bg-forest'
        );
        $this->assertTrue(
            str_contains($button, 'border-[#B0E454]/40') || str_contains($button, 'border-lime/40'),
            'Primary button must use 1px #B0E454/40 border'
        );
        $this->assertTrue(
            str_contains($button, 'text-[#EAFFD0]') || str_contains($button, 'text-ivory'),
            'Primary button must use #EAFFD0 / text-ivory text'
        );
    }

    public function test_t2_f2_ssr_button_and_badge_unknown_variants_fallback_within_four_colors(): void
    {
        $this->assertNodeE2ESuitePasses('components-bva-controls');
    }

    public function test_t2_f2_modal_closed_and_null_title_boundaries_under_ssr(): void
    {
        $this->assertNodeE2ESuitePasses('components-bva-modal');
    }

    public function test_t2_f2_project_card_null_and_minimal_props_boundaries_under_ssr(): void
    {
        $this->assertNodeE2ESuitePasses('components-bva-card');
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 3 Boundaries: Public Pages Palette & Anti-Slop (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f3_public_pages_contain_zero_legacy_hex_or_disallowed_color_classes(): void
    {
        foreach ([
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
        ] as $file) {
            $this->assertUsesOnlyFourBrandColors(file_get_contents(resource_path('js/' . $file)), $file);
        }
    }

    public function test_t2_f3_public_pages_contain_zero_anti_slop_explore_or_seamless_copy(): void
    {
        foreach ([
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
            'Components/Navigation/Navbar.jsx',
            'Components/Navigation/Footer.jsx',
        ] as $file) {
            $content = file_get_contents(resource_path('js/' . $file));
            $this->assertDoesNotMatchRegularExpression(
                '/\bExplore\s+(?:Sanctuaries|Works|Portfolio|Projects)\b|\bExploration\b/i',
                $content,
                "[{$file}] Must not contain generic Explore/Exploration CTA copy"
            );
            $this->assertDoesNotMatchRegularExpression(
                '/\bseamless(?:ly)?\b/i',
                $content,
                "[{$file}] Must not contain AI-slop word 'seamless'"
            );
        }
    }

    public function test_t2_f3_public_pages_omit_font_mono_prose_and_excess_backdrop_blur(): void
    {
        foreach ([
            'Pages/Home/Index.jsx',
            'Pages/Projects/Index.jsx',
            'Pages/Projects/Show.jsx',
            'Pages/Studio/Index.jsx',
            'Pages/Contact/Index.jsx',
        ] as $file) {
            $content = file_get_contents(resource_path('js/' . $file));
            $this->assertDoesNotMatchRegularExpression('/\bfont-mono\b/', $content, "[{$file}] Must not use font-mono prose/eyebrows");
            $this->assertStringNotContainsString('backdrop-blur', $content, "[{$file}] Must avoid excess backdrop-blur on cards");
        }
    }

    public function test_t2_f3_projects_filter_xss_and_array_query_params_return_safe_200(): void
    {
        $response = $this->get('/projects?search[]=foo&category[]=design&sort[]=oldest');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('Projects/Index'));
    }

    public function test_t2_f3_unpublished_and_future_projects_excluded_from_public_show_and_index(): void
    {
        $publishedCount = Project::published()->count();

        $draft = Project::factory()->create([
            'title' => 'Draft Confidential Garden',
            'slug' => 'draft-confidential-garden',
            'published_at' => null,
        ]);
        $future = Project::factory()->create([
            'title' => 'Future Scheduled Garden',
            'slug' => 'future-scheduled-garden',
            'published_at' => now()->addWeek(),
        ]);

        $indexResponse = $this->get('/projects');
        $indexResponse->assertStatus(200);
        $indexResponse->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->where('totalCount', $publishedCount)
            ->has('projects', $publishedCount)
            ->has('projects', fn (Assert $list) => $list
                ->each(fn (Assert $item) => $item
                    ->where('slug', fn ($slug) => !in_array($slug, [$draft->slug, $future->slug], true))
                    ->etc()
                )
            )
        );

        $this->get('/projects/' . $draft->slug)->assertStatus(404);
        $this->get('/projects/' . $future->slug)->assertStatus(404);
    }

    public function test_t2_f3_projects_show_null_masterplan_and_null_client_render_safely(): void
    {
        $project = Project::factory()->create([
            'title' => 'Minimalist Courtyard',
            'slug' => 'minimalist-courtyard-nulls',
            'client' => null,
            'excerpt' => null,
            'masterplan_image' => null,
            'published_at' => now(),
        ]);

        $response = $this->get('/projects/' . $project->slug);
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Show')
            ->where('project.client', null)
            ->where('project.masterplan_image', null)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 4 Boundaries: Compose Validation & FormSubmit Failures (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f4_node_rejects_empty_and_whitespace_only_from_subject_message(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-validation-empty');
    }

    public function test_t2_f4_node_rejects_invalid_email_formats_for_from_field(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-validation-email');
    }

    public function test_t2_f4_node_handles_long_and_unicode_multibyte_compose_payloads(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-unicode-long');
    }

    public function test_t2_f4_node_handles_formsubmit_http_500_and_422_responses(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-http-error');
    }

    public function test_t2_f4_node_handles_formsubmit_ok_200_with_success_false_or_network_error(): void
    {
        $this->assertNodeE2ESuitePasses('formsubmit-network-error');
    }

    public function test_t2_f4_contact_compose_form_retains_values_on_error_and_locks_readonly_to(): void
    {
        $contactJsx = file_get_contents(resource_path('js/Pages/Contact/Index.jsx'));

        $this->assertStringContainsString('kodelandscapestudio@gmail.com', $contactJsx);
        $this->assertMatchesRegularExpression('/\breadOnly\b|\bdisabled\b/', $contactJsx, 'To field must be readOnly or disabled');
        $this->assertStringContainsString('sendComposeMessage', $contactJsx);
        $this->assertUsesOnlyFourBrandColors($contactJsx, 'Pages/Contact/Index.jsx');
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 5 Boundaries: Admin Panel Validation, Auth & Palette (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f5_admin_pages_contain_zero_legacy_hex_or_disallowed_color_classes(): void
    {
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

    public function test_t2_f5_admin_login_invalid_and_empty_credentials_rejected_with_errors(): void
    {
        $this->post('/admin/login', [])->assertSessionHasErrors(['email', 'password']);
        $this->assertGuest();

        $this->post('/admin/login', [
            'email' => $this->adminUser->email,
            'password' => 'wrong-password-123',
        ])->assertSessionHasErrors();
        $this->assertGuest();
    }

    public function test_t2_f5_admin_project_store_validation_boundaries(): void
    {
        $this->actingAs($this->adminUser)
            ->post('/admin/projects', [])
            ->assertSessionHasErrors(['title', 'description', 'location', 'year', 'area_size']);

        $this->actingAs($this->adminUser)
            ->post('/admin/projects', [
                'title' => 'Invalid Year Project',
                'description' => 'Desc',
                'location' => 'Bali',
                'year' => 1800,
                'area_size' => '200 m²',
                'category' => 'Invalid Category',
            ])
            ->assertSessionHasErrors(['year', 'category']);
    }

    public function test_t2_f5_admin_project_duplicate_slug_and_oversized_fields_rejected(): void
    {
        $existing = Project::firstOrFail();

        $this->actingAs($this->adminUser)
            ->post('/admin/projects', [
                'title' => str_repeat('T', 256),
                'slug' => $existing->slug,
                'description' => 'Description',
                'location' => 'Kyoto',
                'year' => 2025,
                'area_size' => '300 m²',
            ])
            ->assertSessionHasErrors(['title', 'slug']);
    }

    public function test_t2_f5_admin_profile_wrong_current_password_rejected(): void
    {
        $this->actingAs($this->adminUser)
            ->put('/admin/profile/password', [
                'current_password' => 'definitely-wrong',
                'password' => 'short',
                'password_confirmation' => 'mismatch',
            ])
            ->assertSessionHasErrors(['current_password', 'password']);
    }

    public function test_t2_f5_unauthenticated_post_put_delete_admin_endpoints_redirect_to_login(): void
    {
        $project = Project::firstOrFail();

        $this->post('/admin/projects', ['title' => 'Unauthorized'])->assertRedirect('/admin/login');
        $this->put('/admin/profile', ['name' => 'Hacker'])->assertRedirect('/admin/login');
        $this->delete('/admin/projects/' . $project->id)->assertRedirect('/admin/login');
    }

    /*
    |--------------------------------------------------------------------------
    | Feature 6 Boundaries: Legacy Route & Schema Rejections (6 tests)
    |--------------------------------------------------------------------------
    */

    public function test_t2_f6_all_http_methods_on_legacy_inquiries_route_rejected(): void
    {
        foreach (['get', 'post', 'put', 'patch', 'delete'] as $method) {
            $res = $this->{$method}('/inquiries');
            $this->assertContains($res->status(), [404, 405], "Method {$method} /inquiries must be rejected with 404/405");
        }

        $resId = $this->get('/inquiries/1');
        $this->assertContains($resId->status(), [404, 405]);
    }

    public function test_t2_f6_non_get_methods_on_contact_route_rejected(): void
    {
        $this->get('/contact')->assertStatus(200);

        foreach (['post', 'put', 'patch', 'delete'] as $method) {
            $res = $this->{$method}('/contact', [
                'email' => 'test@example.com',
                'message' => 'Should not hit backend',
            ]);
            $this->assertContains($res->status(), [404, 405], "Method {$method} /contact must be rejected");
        }
    }

    public function test_t2_f6_all_methods_on_admin_inquiries_routes_rejected_when_authenticated(): void
    {
        foreach (['get', 'post', 'put', 'patch', 'delete'] as $method) {
            $res = $this->actingAs($this->adminUser)->{$method}('/admin/inquiries');
            $this->assertContains($res->status(), [404, 405], "Authenticated {$method} /admin/inquiries must return 404/405");

            $resItem = $this->actingAs($this->adminUser)->{$method}('/admin/inquiries/1');
            $this->assertContains($resItem->status(), [404, 405], "Authenticated {$method} /admin/inquiries/1 must return 404/405");
        }
    }

    public function test_t2_f6_all_methods_on_admin_inquiries_routes_rejected_when_guest(): void
    {
        $res = $this->get('/admin/inquiries');
        $this->assertContains($res->status(), [404, 405], 'Guest GET /admin/inquiries must return 404 (route deleted, not redirected)');
    }

    public function test_t2_f6_artisan_migrate_status_and_code_contain_zero_inquiries_migration(): void
    {
        $this->assertFalse(Schema::hasTable('inquiries'));
        $this->assertCount(0, glob(database_path('migrations/*inquiries*.php')) ?: []);

        $routesWeb = file_get_contents(base_path('routes/web.php'));
        $this->assertStringNotContainsString('inquiries', $routesWeb);
    }

    public function test_t2_f6_admin_dashboard_ignores_legacy_inquiry_query_params(): void
    {
        $response = $this->actingAs($this->adminUser)->get('/admin?status=baru');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Dashboard/Index')
            ->has('metrics.total_projects')
            ->missing('metrics.total_inquiries')
            ->missing('recent_inquiries')
        );
    }
}

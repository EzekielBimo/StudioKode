<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectImage;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ChallengerM1Test extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    /**
     * Challenger C1: Search with SQL LIKE wildcard character '%'
     * Should search for literal '%' or match safely without SQL error.
     */
    public function test_project_search_with_percent_wildcard(): void
    {
        $response = $this->get('/projects?search=%');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    /**
     * Challenger C2: Search with SQL LIKE wildcard character '_'
     */
    public function test_project_search_with_underscore_wildcard(): void
    {
        $response = $this->get('/projects?search=_');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects')
        );
    }

    /**
     * Challenger C3: Search with SQL injection payload `' OR '1'='1`
     * Must not dump unfiltered results or cause SQL syntax error.
     */
    public function test_project_search_sql_injection_resilience(): void
    {
        $response = $this->get("/projects?search=' OR '1'='1");
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    /**
     * Challenger C4: Search with HTML script tag
     */
    public function test_project_search_html_script_injection(): void
    {
        $response = $this->get('/projects?search=<script>alert("xss")</script>');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
            ->where('filters.search', '<script>alert("xss")</script>')
        );
    }

    /**
     * Challenger C5: Search with Unicode/Japanese text
     */
    public function test_project_search_with_unicode_japanese(): void
    {
        // "Kyoto" in seeded DB is in English, searching Japanese should safely return 0 results
        $response = $this->get('/projects?search=京都');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 0)
        );
    }

    /**
     * Challenger C6: Search with leading and trailing whitespace
     */
    public function test_project_search_trims_whitespace(): void
    {
        $response = $this->get('/projects?search=%20%20Kyoto%20%20');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 1)
            ->where('projects.0.slug', 'moss-stone-sanctuary')
        );
    }

    /**
     * Challenger C7: Unrecognized sort parameter falls back gracefully to default (newest)
     */
    public function test_project_unrecognized_sort_defaults_gracefully(): void
    {
        $response = $this->get('/projects?sort=malicious_or_unknown_sort_value');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 6)
            ->where('filters.sort', 'malicious_or_unknown_sort_value')
        );
    }

    /**
     * Challenger C8: Area size descending sort order strictly verified
     */
    public function test_project_sort_area_descending_exact_order(): void
    {
        $response = $this->get('/projects?sort=area_desc');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Projects/Index')
            ->has('projects', 6)
            ->where('projects', function ($projects) {
                $slugs = collect($projects)->pluck('slug')->all();
                $expected = [
                    'coastal-dune-pine-refuge',    // 2,100 m²
                    'verdant-terrace-estate',      // 1,250 m²
                    'highland-mist-alpine-garden', // 850 m²
                    'oasis-dune-residence',        // 620 m²
                    'moss-stone-sanctuary',        // 380 m²
                    'atelier-botanica-courtyard',  // 180 m²
                ];
                return $slugs === $expected;
            })
        );
    }
}

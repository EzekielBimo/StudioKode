<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomepageOptimizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
        $this->seed(DatabaseSeeder::class);
    }

    /**
     * Test that the homepage returns HTTP 200 and loads Inertia Home/Index component with required props.
     */
    public function test_homepage_returns_http_200_and_renders_home_index_with_props(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->has('featuredProjects')
            ->has('statistics')
            ->has('philosophyHighlights')
        );
    }

    /**
     * Test that HomeController caches featured projects under 'home.featured_projects'.
     */
    public function test_homepage_caches_featured_projects(): void
    {
        Cache::forget('home.featured_projects');
        $this->assertFalse(Cache::has('home.featured_projects'));

        $response = $this->get('/');
        $response->assertStatus(200);

        $this->assertTrue(Cache::has('home.featured_projects'));
        $cachedProjects = Cache::get('home.featured_projects');
        $this->assertNotEmpty($cachedProjects);
        $this->assertLessThanOrEqual(3, count($cachedProjects));
    }

    /**
     * Test that storing a new project clears the home.featured_projects cache.
     */
    public function test_admin_project_store_invalidates_featured_projects_cache(): void
    {
        $admin = User::factory()->create();
        Cache::put('home.featured_projects', ['dummy'], 3600);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $response = $this->actingAs($admin)->post(route('admin.projects.store'), [
            'title' => 'New Sanctuaried Retreat',
            'location' => 'Sintra, Portugal',
            'year' => 2025,
            'area_size' => '1,450 m²',
            'description' => 'A tranquil retreat embedded within ancient granite monoliths.',
            'is_featured' => true,
            'published_at' => now()->toDateTimeString(),
        ]);

        $response->assertRedirect(route('admin.projects.index'));
        $this->assertFalse(Cache::has('home.featured_projects'));
    }

    /**
     * Test that updating an existing project clears the home.featured_projects cache.
     */
    public function test_admin_project_update_invalidates_featured_projects_cache(): void
    {
        $admin = User::factory()->create();
        $project = Project::first();
        Cache::put('home.featured_projects', ['dummy'], 3600);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $response = $this->actingAs($admin)->put(route('admin.projects.update', $project), [
            'title' => 'Updated Sanctuary Title',
            'location' => $project->location,
            'year' => $project->year,
            'area_size' => $project->area_size,
            'description' => $project->description,
            'is_featured' => true,
            'published_at' => now()->toDateTimeString(),
        ]);

        $response->assertRedirect(route('admin.projects.index'));
        $this->assertFalse(Cache::has('home.featured_projects'));
    }

    /**
     * Test that deleting a project clears the home.featured_projects cache.
     */
    public function test_admin_project_destroy_invalidates_featured_projects_cache(): void
    {
        $admin = User::factory()->create();
        $project = Project::first();
        Cache::put('home.featured_projects', ['dummy'], 3600);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $response = $this->actingAs($admin)->delete(route('admin.projects.destroy', $project));

        $response->assertRedirect(route('admin.projects.index'));
        $this->assertFalse(Cache::has('home.featured_projects'));
    }

    /**
     * Test that the root Blade template renders the instant branded loading skeleton.
     */
    public function test_root_template_renders_instant_branded_skeleton(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $content = $response->getContent();
        $this->assertStringContainsString('id="app-skeleton"', $content);
        $this->assertStringContainsString('StudioKode', $content);
        $this->assertStringContainsString('Landscape Architecture', $content);
        $this->assertStringContainsString('id="app"', $content);
        $this->assertStringContainsString('&display=swap', $content);
    }

    /**
     * Test that HomeController@index supplies portfolioPhotos with all published covers and ordered
     * gallery images while excluding masterplan_image and unpublished projects, and keeping core props intact.
     */
    public function test_homepage_supplies_portfolio_photos_excluding_masterplans_and_unpublished_projects(): void
    {
        ProjectImage::query()->delete();
        Project::query()->delete();
        Cache::forget('home.featured_projects');

        $alpha = Project::factory()->create([
            'title' => 'Alpha Terraces',
            'slug' => 'alpha-terraces',
            'location' => 'Ubud, Bali',
            'year' => 2024,
            'category' => Project::CATEGORY_DESIGN,
            'cover_image' => 'projects/alpha-cover.jpg',
            'masterplan_image' => 'projects/alpha-masterplan.jpg',
            'excerpt' => 'Terraced volcanic sanctuary.',
            'is_featured' => true,
            'published_at' => now()->subDay(),
        ]);

        ProjectImage::factory()->create([
            'project_id' => $alpha->id,
            'image_path' => 'projects/alpha-gallery-second.jpg',
            'caption' => 'Second gallery frame',
            'sort_order' => 2,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $alpha->id,
            'image_path' => 'projects/alpha-gallery-first.jpg',
            'caption' => 'First gallery frame',
            'sort_order' => 1,
        ]);

        $beta = Project::factory()->create([
            'title' => 'Beta Coastal Courtyard',
            'slug' => 'beta-coastal-courtyard',
            'location' => 'Canggu, Bali',
            'year' => 2023,
            'category' => Project::CATEGORY_CONSTRUCTION,
            'cover_image' => 'https://example.com/beta-cover.jpg',
            'masterplan_image' => 'projects/beta-masterplan.jpg',
            'excerpt' => 'Limestone courtyard by the sea.',
            'is_featured' => false,
            'published_at' => now()->subDays(5),
        ]);

        ProjectImage::factory()->create([
            'project_id' => $beta->id,
            'image_path' => 'projects/beta-gallery.jpg',
            'caption' => null,
            'sort_order' => 1,
        ]);

        $draft = Project::factory()->create([
            'title' => 'Draft Sanctuary',
            'slug' => 'draft-sanctuary',
            'cover_image' => 'projects/draft-cover.jpg',
            'masterplan_image' => 'projects/draft-masterplan.jpg',
            'published_at' => null,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $draft->id,
            'image_path' => 'projects/draft-gallery.jpg',
            'sort_order' => 1,
        ]);

        $scheduled = Project::factory()->create([
            'title' => 'Future Sanctuary',
            'slug' => 'future-sanctuary',
            'cover_image' => 'projects/future-cover.jpg',
            'published_at' => now()->addDays(7),
        ]);
        ProjectImage::factory()->create([
            'project_id' => $scheduled->id,
            'image_path' => 'projects/future-gallery.jpg',
            'sort_order' => 1,
        ]);

        $response = $this->get('/');
        $response->assertStatus(200);

        $response->assertInertia(function (Assert $page) {
            $page->component('Home/Index')
                ->has('featuredProjects', 2)
                ->has('statistics', 4)
                ->where('statistics.0.value', '15+')
                ->where('statistics.0.label', 'Years Experience')
                ->has('philosophyHighlights', 3)
                ->has('portfolioPhotos', 5);

            $photos = $page->toArray()['props']['portfolioPhotos'];
            $paths = array_column($photos, 'image_path');

            $this->assertSame([
                'projects/alpha-cover.jpg',
                'projects/alpha-gallery-first.jpg',
                'projects/alpha-gallery-second.jpg',
                'https://example.com/beta-cover.jpg',
                'projects/beta-gallery.jpg',
            ], $paths);

            $excluded = [
                'projects/alpha-masterplan.jpg',
                'projects/beta-masterplan.jpg',
                'projects/draft-cover.jpg',
                'projects/draft-gallery.jpg',
                'projects/future-cover.jpg',
                'projects/future-gallery.jpg',
            ];
            foreach ($excluded as $forbidden) {
                $this->assertNotContains($forbidden, $paths);
            }

            foreach ($photos as $photo) {
                $this->assertArrayHasKey('id', $photo);
                $this->assertArrayHasKey('image_path', $photo);
                $this->assertArrayHasKey('caption', $photo);
                $this->assertArrayHasKey('project_title', $photo);
                $this->assertArrayHasKey('project_slug', $photo);
                $this->assertArrayHasKey('location', $photo);
                $this->assertArrayHasKey('year', $photo);
                $this->assertArrayHasKey('category', $photo);
                $this->assertNotSame('', trim((string) $photo['caption']));
            }
        });
    }

    /**
     * Test that equivalent image path variants are deduplicated and empty/blank paths are omitted.
     */
    public function test_homepage_deduplicates_equivalent_portfolio_photo_paths_and_omits_empty_entries(): void
    {
        ProjectImage::query()->delete();
        Project::query()->delete();
        Cache::forget('home.featured_projects');

        $projectA = Project::factory()->create([
            'title' => 'Dedup Primary',
            'slug' => 'dedup-primary',
            'cover_image' => 'projects/shared-garden.jpg',
            'is_featured' => true,
            'published_at' => now()->subDays(2),
        ]);

        ProjectImage::factory()->create([
            'project_id' => $projectA->id,
            'image_path' => '/storage/projects/shared-garden.jpg',
            'sort_order' => 1,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $projectA->id,
            'image_path' => 'storage/projects/shared-garden.jpg',
            'sort_order' => 2,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $projectA->id,
            'image_path' => '   ',
            'sort_order' => 3,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $projectA->id,
            'image_path' => '',
            'sort_order' => 4,
        ]);

        $projectB = Project::factory()->create([
            'title' => 'Dedup Secondary',
            'slug' => 'dedup-secondary',
            'cover_image' => 'https://example.com/unique-garden.jpg',
            'is_featured' => false,
            'published_at' => now()->subDay(),
        ]);

        ProjectImage::factory()->create([
            'project_id' => $projectB->id,
            'image_path' => 'https://example.com/unique-garden.jpg',
            'sort_order' => 1,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $projectB->id,
            'image_path' => 'projects/distinct-garden.jpg',
            'sort_order' => 2,
        ]);

        $response = $this->get('/');
        $response->assertStatus(200);

        $response->assertInertia(function (Assert $page) {
            $page->component('Home/Index')
                ->has('portfolioPhotos', 3);

            $photos = $page->toArray()['props']['portfolioPhotos'];
            foreach ($photos as $photo) {
                $this->assertNotSame('', trim((string) $photo['image_path']));
            }
        });
    }

    /**
     * Test that HomeController@index returns an empty portfolioPhotos array when no published projects exist.
     */
    public function test_homepage_returns_empty_portfolio_photos_when_database_has_no_published_projects(): void
    {
        ProjectImage::query()->delete();
        Project::query()->delete();
        Cache::forget('home.featured_projects');

        $response = $this->get('/');
        $response->assertStatus(200);

        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home/Index')
            ->where('portfolioPhotos', [])
            ->where('featuredProjects', [])
            ->has('statistics', 4)
            ->has('philosophyHighlights', 3)
        );
    }

    /**
     * Test that portfolioPhotos reflects new gallery images immediately even when home.featured_projects is cached.
     */
    public function test_homepage_portfolio_photos_reflect_live_gallery_changes_while_featured_cache_stays_warm(): void
    {
        // Warm featured projects cache
        $this->get('/')->assertStatus(200);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $publishedProject = Project::published()->firstOrFail();
        $newPath = 'projects/live-added-gallery-frame.jpg';

        ProjectImage::factory()->create([
            'project_id' => $publishedProject->id,
            'image_path' => $newPath,
            'caption' => 'Freshly uploaded courtyard frame',
            'sort_order' => 99,
        ]);

        $response = $this->get('/');
        $response->assertStatus(200);
        $this->assertTrue(Cache::has('home.featured_projects'));

        $response->assertInertia(function (Assert $page) use ($newPath) {
            $photos = $page->toArray()['props']['portfolioPhotos'];
            $paths = array_column($photos, 'image_path');
            $this->assertContains($newPath, $paths);
        });
    }

    /**
     * Test that optional/empty project & image metadata and default-cover/public/storage path prefixes normalize cleanly.
     */
    public function test_homepage_normalizes_default_cover_public_storage_prefixes_and_optional_metadata(): void
    {
        ProjectImage::query()->delete();
        Project::query()->delete();
        Cache::forget('home.featured_projects');

        $project = Project::factory()->create([
            'title' => 'Minimal Metadata Sanctuary',
            'slug' => 'minimal-metadata-sanctuary',
            'excerpt' => null,
            'location' => '',
            'year' => 0,
            'category' => '',
            'cover_image' => 'projects/default-cover.jpg',
            'is_featured' => true,
            'published_at' => now()->subDay(),
        ]);

        ProjectImage::factory()->create([
            'project_id' => $project->id,
            'image_path' => 'storage/projects/default-cover.jpg',
            'caption' => null,
            'sort_order' => 1,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $project->id,
            'image_path' => 'public/projects/shared-stone.jpg',
            'caption' => null,
            'sort_order' => 2,
        ]);
        ProjectImage::factory()->create([
            'project_id' => $project->id,
            'image_path' => '/storage/projects/shared-stone.jpg',
            'caption' => 'Duplicate with /storage prefix',
            'sort_order' => 3,
        ]);

        $response = $this->get('/');
        $response->assertStatus(200);

        $response->assertInertia(function (Assert $page) {
            $page->component('Home/Index')
                ->has('portfolioPhotos', 2);

            $photos = $page->toArray()['props']['portfolioPhotos'];
            foreach ($photos as $photo) {
                $this->assertIsString($photo['id']);
                $this->assertIsString($photo['image_path']);
                $this->assertNotSame('', trim($photo['image_path']));
                $this->assertSame('Minimal Metadata Sanctuary', $photo['project_title']);
                $this->assertSame('minimal-metadata-sanctuary', $photo['project_slug']);
                $this->assertSame('Minimal Metadata Sanctuary', $photo['caption']);
                $this->assertArrayHasKey('location', $photo);
                $this->assertArrayHasKey('year', $photo);
                $this->assertArrayHasKey('category', $photo);
            }
        });
    }

    /**
     * Regression test ensuring Home/Index.jsx renders clickable portfolio photos linking to project pages
     * with a dynamic key and fallback guard, without dimming scrim overlays.
     */
    public function test_home_index_portfolio_photos_are_clickable_with_fallback_guard(): void
    {
        $homePagePath = resource_path('js/Pages/Home/Index.jsx');
        $this->assertFileExists($homePagePath);
        $content = file_get_contents($homePagePath);

        $this->assertStringContainsString('FALLBACK_IMAGE', $content);
        $this->assertStringContainsString('dataset.fallback', $content);
        $this->assertStringContainsString('/projects/${photo.project_slug}', $content);

        $matched = preg_match_all('/<img\b[^>]*photo\.image_path[^>]*>/s', $content, $imgTags);
        $this->assertGreaterThanOrEqual(1, $matched, 'Expected at least one portfolio <img> rendering photo.image_path.');

        foreach ($imgTags[0] as $imgTag) {
            $this->assertMatchesRegularExpression(
                '/\bkey=\{/',
                $imgTag,
                "Portfolio <img> must declare a dynamic key={...} so onError fallback state resets cleanly: {$imgTag}"
            );
        }
    }
}

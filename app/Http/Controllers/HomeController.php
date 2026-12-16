<?php

namespace App\Http\Controllers;

use App\Models\Project;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the studio home page.
     */
    public function index(): Response
    {
        // Retrieve top featured projects with fallback to latest published projects in a single weighted query, cached for 1 hour
        $featuredProjects = Cache::remember('home.featured_projects', 3600, function () {
            return Project::published()
                ->orderByDesc('is_featured')
                ->orderByDesc('year')
                ->orderByDesc('id')
                ->take(3)
                ->get();
        });

        // Studio key metrics
        $statistics = [
            ['value' => '15+', 'label' => 'Years Experience'],
            ['value' => '48+', 'label' => 'Curated Sanctuaries'],
            ['value' => '12', 'label' => 'Design Accolades'],
            ['value' => '100%', 'label' => 'Ecological Integrity'],
        ];

        // Core architectural pillars for hero and philosophy sections
        $philosophyHighlights = [
            [
                'number' => '01',
                'title' => 'Topographical Symbiosis',
                'description' => 'Every architectural intervention begins with meticulous reading of preexisting contours, hydrology, and microclimates.',
            ],
            [
                'number' => '02',
                'title' => 'Botanical Longevity',
                'description' => 'Curating resilient, self-sustaining plant communities that mature gracefully into generational living tapestries.',
            ],
            [
                'number' => '03',
                'title' => 'Tactile Materiality',
                'description' => 'Dry-stacked regional stone, charred timber, and raw metals patinated naturally by regional sun and rainwater.',
            ],
        ];

        // Retrieve all published projects with gallery images (uncached so admin changes appear immediately)
        $portfolioPhotos = $this->buildPortfolioPhotos();

        return Inertia::render('Home/Index', [
            'featuredProjects' => $featuredProjects,
            'statistics' => $statistics,
            'philosophyHighlights' => $philosophyHighlights,
            'portfolioPhotos' => $portfolioPhotos,
        ]);
    }

    /**
     * Collect unique, non-empty cover and gallery photographs from published projects.
     *
     * @return array<int, array<string, mixed>>
     */
    private function buildPortfolioPhotos(): array
    {
        $projects = Project::published()
            ->with('images')
            ->orderByDesc('is_featured')
            ->orderByDesc('year')
            ->orderByDesc('id')
            ->get();

        $photos = [];
        $seen = [];

        $appendPhoto = function (string $id, ?string $rawPath, ?string $caption, Project $project) use (&$photos, &$seen): void {
            if (!is_string($rawPath)) {
                return;
            }

            $trimmed = trim($rawPath);
            if ($trimmed === '') {
                return;
            }

            $imagePath = $this->normalizeOutputPhotoPath($trimmed);
            $canonical = $this->canonicalizePhotoPath($imagePath);
            if ($imagePath === '' || $canonical === '' || isset($seen[$canonical])) {
                return;
            }
            $seen[$canonical] = true;

            $resolvedCaption = trim((string) ($caption ?? ''));
            if ($resolvedCaption === '') {
                $resolvedCaption = trim((string) ($project->excerpt ?? ''));
            }
            if ($resolvedCaption === '') {
                $resolvedCaption = (string) $project->title;
            }

            $photos[] = [
                'id' => $id,
                'image_path' => $imagePath,
                'caption' => $resolvedCaption,
                'project_title' => (string) $project->title,
                'project_slug' => (string) $project->slug,
                'location' => (string) ($project->location ?? ''),
                'year' => $project->year !== null ? (int) $project->year : null,
                'category' => $project->category,
            ];
        };

        foreach ($projects as $project) {
            // Explicitly exclude masterplan_image (schematic drawings, not portfolio photography)
            $appendPhoto("cover-{$project->id}", $project->cover_image, $project->excerpt, $project);

            foreach ($project->images->sortBy('sort_order') as $image) {
                $appendPhoto("image-{$image->id}", $image->image_path, $image->caption, $project);
            }
        }

        return $photos;
    }

    /**
     * Normalize relative local paths for frontend resolveImageUrl() (backslashes, ./, public/ prefix).
     */
    private function normalizeOutputPhotoPath(string $path): string
    {
        if (preg_match('#^(https?://|data:|blob:)#i', $path) === 1) {
            return $path;
        }

        $normalized = str_replace('\\', '/', $path);
        $normalized = preg_replace('#/+#', '/', $normalized) ?? $normalized;
        $normalized = preg_replace('#^(?:\./|public/)+#i', '', $normalized) ?? $normalized;

        return $normalized;
    }

    /**
     * Normalize a photograph path/URL for deduplication across storage/public prefix variants.
     */
    private function canonicalizePhotoPath(string $path): string
    {
        if (preg_match('#^(https?://|data:|blob:)#i', $path) === 1) {
            return $path;
        }

        $normalized = str_replace('\\', '/', $path);
        $normalized = preg_replace('#/+#', '/', $normalized) ?? $normalized;
        $normalized = preg_replace('#^(\./)+#', '', $normalized) ?? $normalized;
        $normalized = ltrim($normalized, '/');

        while (preg_match('#^(public|storage)/#i', $normalized) === 1) {
            $normalized = preg_replace('#^(public|storage)/#i', '', $normalized) ?? $normalized;
            $normalized = ltrim($normalized, '/');
        }

        if ($normalized === 'projects/default-cover.jpg') {
            return 'assets/backgrounds/hero-landscape.webp';
        }

        return $normalized;
    }
}

<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\ProjectImage;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ProductionPortfolioSeeder extends Seeder
{
    /**
     * Sync the real Kode Landscape Studio portfolio projects and gallery images
     * from database/data/portfolio_projects.json into the database.
     */
    public function run(): void
    {
        $jsonPath = database_path('data/portfolio_projects.json');
        if (!is_file($jsonPath)) {
            return;
        }

        $projects = json_decode((string) file_get_contents($jsonPath), true);
        if (!is_array($projects) || count($projects) === 0) {
            return;
        }

        $targetSlugs = array_values(array_filter(array_map(
            fn (array $item) => $item['slug'] ?? null,
            $projects
        )));

        // Remove outdated placeholder projects not in the production portfolio
        if (count($targetSlugs) > 0) {
            $staleIds = Project::whereNotIn('slug', $targetSlugs)->pluck('id');
            if ($staleIds->isNotEmpty()) {
                ProjectImage::whereIn('project_id', $staleIds)->delete();
                Project::whereIn('id', $staleIds)->delete();
            }
        }

        foreach ($projects as $projectData) {
            $galleryImages = $projectData['images'] ?? [];
            unset($projectData['images']);

            if (!empty($projectData['published_at'])) {
                $projectData['published_at'] = Carbon::parse($projectData['published_at'])
                    ->setTimezone(config('app.timezone'));
            } else {
                $projectData['published_at'] = null;
            }

            $slug = $projectData['slug'];
            $project = Project::updateOrCreate(['slug' => $slug], $projectData);

            $keptIds = [];
            foreach ($galleryImages as $index => $imageData) {
                $sortOrder = (int) ($imageData['sort_order'] ?? ($index + 1));
                $attrs = [
                    'project_id' => $project->id,
                    'image_path' => $imageData['image_path'],
                    'caption' => $imageData['caption'] ?? null,
                    'sort_order' => $sortOrder,
                ];

                $existing = ProjectImage::where('project_id', $project->id)
                    ->where('sort_order', $sortOrder)
                    ->orderBy('id')
                    ->first();

                if ($existing) {
                    $existing->update($attrs);
                    $keptIds[] = $existing->id;
                } else {
                    $created = ProjectImage::create($attrs);
                    $keptIds[] = $created->id;
                }
            }

            ProjectImage::where('project_id', $project->id)
                ->when(count($keptIds) > 0, fn ($q) => $q->whereNotIn('id', $keptIds))
                ->delete();
        }

        try {
            Cache::forget('home.featured_projects');
        } catch (\Throwable) {
            // Ignore cache driver errors during CLI/migration runs
        }
    }
}

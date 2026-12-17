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

        DB::transaction(function () use ($projects) {
            if (DB::getDriverName() === 'pgsql') {
                DB::statement('SELECT pg_advisory_xact_lock(873421901)');
            }

            ProjectImage::query()->delete();
            Project::query()->delete();

            foreach ($projects as $projectData) {
                $galleryImages = $projectData['images'] ?? [];
                unset($projectData['images']);

                if (!empty($projectData['published_at'])) {
                    $projectData['published_at'] = Carbon::parse($projectData['published_at'])
                        ->setTimezone(config('app.timezone'));
                } else {
                    $projectData['published_at'] = null;
                }

                $project = Project::create($projectData);

                foreach ($galleryImages as $index => $imageData) {
                    ProjectImage::create([
                        'project_id' => $project->id,
                        'image_path' => $imageData['image_path'],
                        'caption' => $imageData['caption'] ?? null,
                        'sort_order' => (int) ($imageData['sort_order'] ?? ($index + 1)),
                    ]);
                }
            }
        });

        try {
            Cache::forget('home.featured_projects');
        } catch (\Throwable) {
            // Ignore cache driver errors during CLI/migration runs
        }
    }
}

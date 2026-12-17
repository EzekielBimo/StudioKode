<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public $withinTransaction = false;

    /**
     * Remove duplicate project_images rows caused by concurrent cold-start migrations.
     */
    public function up(): void
    {
        if (!app()->environment('production')) {
            return;
        }

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('
                DELETE FROM project_images a
                USING project_images b
                WHERE a.id > b.id
                  AND a.project_id = b.project_id
                  AND a.image_path = b.image_path
            ');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No-op
    }
};

<?php

use Database\Seeders\ProductionPortfolioSeeder;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public $withinTransaction = false;

    /**
     * Sync updated StudioKode portfolio projects once on production deploy.
     */
    public function up(): void
    {
        if (!app()->environment('production')) {
            return;
        }

        (new ProductionPortfolioSeeder())->run();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Intentionally left non-destructive to preserve live portfolio records.
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('withdrawals', function (Blueprint $table) {
            // These columns already exist in Supabase — skip gracefully if present.
            // This migration is kept for fresh-install reproducibility.
            if (!Schema::hasColumn('withdrawals', 'admin_id')) {
                $table->uuid('admin_id')->nullable()->after('store_id');
                $table->foreign('admin_id')->references('id')->on('profiles')->nullOnDelete();
            }

            // store_id is already nullable in Supabase — no action needed for existing DB.
            // On fresh install, the create migration above already sets it nullable.
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('withdrawals', function (Blueprint $table) {
            $table->dropForeign(['admin_id']);
            $table->dropColumn('admin_id');
            
            $table->dropForeign(['store_id']);
            $table->foreignUlid('store_id')->nullable(false)->change()->constrained('stores')->cascadeOnDelete();
        });
    }
};

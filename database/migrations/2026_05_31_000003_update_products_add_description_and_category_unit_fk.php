<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            // Add product description column
            $table->text('description')->nullable()->after('name');

            // Change category from enum to string (PostgreSQL does not support
            // ALTER COLUMN on enum easily, so we add a new string column and
            // copy the value, then drop the old enum column)
            $table->string('category_new')->nullable()->after('category');

            // Add optional FK columns for future use (nullable to be non-breaking)
            $table->uuid('category_id')->nullable()->after('category_new');
            $table->uuid('unit_id')->nullable()->after('unit');
        });

        // Copy enum values to the new string column
        DB::statement('UPDATE products SET category_new = category::text');

        Schema::table('products', function (Blueprint $table) {
            // Drop old enum column (PostgreSQL)
            $table->dropColumn('category');
        });

        // Rename category_new → category
        DB::statement('ALTER TABLE products RENAME COLUMN category_new TO category');

        // Add FK constraints (soft — no strict ON DELETE for data safety)
        Schema::table('products', function (Blueprint $table) {
            $table->foreign('category_id')->references('id')->on('categories')->nullOnDelete();
            $table->foreign('unit_id')->references('id')->on('units')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['category_id']);
            $table->dropForeign(['unit_id']);
            $table->dropColumn(['description', 'category_id', 'unit_id']);
        });

        // Note: restoring enum type from string is not automatically reversible.
        // category column remains as string in rollback.
    }
};

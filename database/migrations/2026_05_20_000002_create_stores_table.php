<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stores', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(\Illuminate\Support\Facades\DB::raw('gen_random_uuid()'));
            $table->uuid('owner_id');
            $table->foreign('owner_id')->references('id')->on('profiles')->onDelete('cascade');
            $table->string('store_name');
            $table->text('description')->nullable();
            $table->text('address');
            $table->decimal('location_lat', 10, 8)->nullable();
            $table->decimal('location_long', 11, 8)->nullable();
            $table->boolean('verified')->default(false);
            $table->decimal('wallet_balance', 15, 2)->default(0);
            $table->timestamps();

            // Composite index for geospatial bounding-box queries
            $table->index(['location_lat', 'location_long']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stores');
    }
};

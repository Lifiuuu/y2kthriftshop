<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requests', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(\Illuminate\Support\Facades\DB::raw('gen_random_uuid()'));
            $table->uuid('customer_id');
            $table->foreign('customer_id')->references('id')->on('profiles')->onDelete('cascade');
            $table->string('item_name');
            $table->enum('category', ['sayur', 'buah', 'ikan', 'daging', 'produk peternakan']);
            $table->integer('volume'); // in kg
            $table->decimal('budget_limit', 12, 2); // max price per kg
            $table->date('deadline');
            $table->text('notes')->nullable();
            $table->enum('status', ['open', 'closed'])->default('open');
            $table->decimal('location_lat', 10, 8)->nullable();
            $table->decimal('location_long', 11, 8)->nullable();
            $table->timestamps();

            $table->index(['status', 'deadline']);
            $table->index(['location_lat', 'location_long']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('requests');
    }
};

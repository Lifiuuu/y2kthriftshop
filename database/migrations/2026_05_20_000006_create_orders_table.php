<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(\Illuminate\Support\Facades\DB::raw('gen_random_uuid()'));
            $table->uuid('customer_id');
            $table->foreign('customer_id')->references('id')->on('profiles')->onDelete('cascade');
            $table->uuid('store_id');
            $table->foreign('store_id')->references('id')->on('stores')->onDelete('cascade');
            $table->uuid('bid_id')->nullable();
            $table->foreign('bid_id')->references('id')->on('bids')->onDelete('set null');
            $table->enum('source', ['catalog', 'bidding']);
            $table->enum('payment_method', ['va', 'qris', 'cod']);
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');
            $table->string('delivery_barcode')->unique(); // UUID v4, encoded as Code 128
            $table->enum('status', ['pending', 'processing', 'shipped', 'completed'])->default('pending');
            $table->decimal('total_price', 15, 2);
            $table->decimal('delivery_distance_km', 8, 2)->nullable();
            $table->decimal('delivery_fee', 10, 2)->default(0);
            $table->text('delivery_address')->nullable();
            $table->timestamps();

            $table->index(['customer_id', 'status']);
            $table->index(['store_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};

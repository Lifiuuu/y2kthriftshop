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
        Schema::table('stores', function (Blueprint $table) {
            $table->text('proof_of_land_image')->nullable();
            $table->text('qris_image')->nullable();
            $table->string('bank_name')->nullable();
            $table->string('account_number')->nullable();
            $table->string('account_owner')->nullable();
            $table->decimal('delivery_fee_per_km', 10, 2)->default(0.00)->change();
            $table->json('delivery_time_slots')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropColumn([
                'proof_of_land_image',
                'qris_image',
                'bank_name',
                'account_number',
                'account_owner',
                'delivery_time_slots',
            ]);
        });
    }
};

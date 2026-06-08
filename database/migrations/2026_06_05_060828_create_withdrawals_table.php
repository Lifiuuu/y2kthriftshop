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
        // Table already exists in Supabase with store_id (nullable) + admin_id columns.
        // Using createIfNotExists so this migration is safe to run on fresh installs too.
        if (!Schema::hasTable('withdrawals')) {
            Schema::create('withdrawals', function (Blueprint $table) {
                $table->uuid('id')->primary()->default(\DB::raw('gen_random_uuid()'));
                $table->uuid('store_id')->nullable();
                $table->uuid('admin_id')->nullable();
                $table->decimal('amount', 15, 2);
                $table->string('status', 50)->default('pending');
                $table->string('xendit_disbursement_id', 255)->nullable();
                $table->string('bank_code', 50);
                $table->string('account_number', 100);
                $table->string('account_owner', 255);
                $table->timestampsTz();

                $table->foreign('store_id')->references('id')->on('stores')->cascadeOnDelete();
                $table->foreign('admin_id')->references('id')->on('profiles')->nullOnDelete();

                $table->index(['store_id', 'status'], 'idx_withdrawals_store_status');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('withdrawals');
    }
};

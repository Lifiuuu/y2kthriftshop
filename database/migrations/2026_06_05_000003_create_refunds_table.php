<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('refunds', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('order_id');
            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $table->text('reason');
            $table->string('evidence_url')->nullable();
            $table->string('bank_code');      // e.g., 'BCA', 'BRI', 'DANA', 'OVO'
            $table->string('account_number'); // nomor rekening / nomor HP e-wallet
            $table->string('account_name')->nullable(); // nama pemilik rekening
            $table->decimal('amount', 15, 2);
            $table->enum('status', ['pending', 'approved', 'failed'])->default('pending');
            $table->text('failure_reason')->nullable();
            $table->timestamps();

            $table->index(['order_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refunds');
    }
};

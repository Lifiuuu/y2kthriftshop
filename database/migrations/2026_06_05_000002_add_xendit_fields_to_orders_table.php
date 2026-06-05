<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_url')->nullable()->after('payment_method');
            $table->string('xendit_invoice_id')->nullable()->after('payment_url');
            $table->decimal('admin_fee', 10, 2)->default(0)->after('delivery_fee');
            $table->decimal('service_fee', 10, 2)->default(2000)->after('admin_fee');
        });

        // Extend the status ENUM to include 'komplain' and 'refunded'
        // Using raw SQL for PostgreSQL ENUM alteration
        DB::statement("ALTER TYPE orders_status_enum ADD VALUE IF NOT EXISTS 'komplain'");
        DB::statement("ALTER TYPE orders_status_enum ADD VALUE IF NOT EXISTS 'refunded'");
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['payment_url', 'xendit_invoice_id', 'admin_fee', 'service_fee']);
        });
        // Note: PostgreSQL does not support removing ENUM values easily.
        // 'komplain' and 'refunded' values would remain in the type.
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->string('xendit_sub_account_id')->nullable()->after('account_owner');
            $table->decimal('active_balance', 15, 2)->default(0)->after('xendit_sub_account_id');
            $table->decimal('escrow_balance', 15, 2)->default(0)->after('active_balance');
        });
    }

    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropColumn(['xendit_sub_account_id', 'active_balance', 'escrow_balance']);
        });
    }
};

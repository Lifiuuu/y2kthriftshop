<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('units', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('name');
            $table->string('symbol')->unique();
            $table->timestamps();
        });

        // Seed the canonical units
        DB::table('units')->insert([
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Kilogram',     'symbol' => 'kg',       'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Gram',         'symbol' => 'g',        'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Liter',        'symbol' => 'L',        'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Kuintal',      'symbol' => 'kwintal',  'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Ton',          'symbol' => 'ton',      'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Ikat',         'symbol' => 'ikat',     'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Pcs/Kemasan',  'symbol' => 'pcs',      'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('units');
    }
};

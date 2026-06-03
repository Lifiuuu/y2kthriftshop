<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('name');
            $table->string('slug')->unique();
            $table->timestamps();
        });

        // Seed the 6 canonical categories
        DB::table('categories')->insert([
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Sayur & Bumbu Dapur', 'slug' => 'sayur', 'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Buah-buahan',          'slug' => 'buah',  'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Daging & Unggas',      'slug' => 'daging','created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Ikan & Hasil Laut',    'slug' => 'ikan',  'created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Sembako & Biji-bijian','slug' => 'sembako','created_at' => now(), 'updated_at' => now()],
            ['id' => DB::raw('gen_random_uuid()'), 'name' => 'Olahan Pangan',        'slug' => 'olahan','created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};

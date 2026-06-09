<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$profile = \App\Models\Profile::where('role', 'supplier')->first();
$store = \App\Models\Store::where('owner_id', $profile->id)->first();
$lat = (float) $store->location_lat;
$lng = (float) $store->location_long;
$radius = 50;
$bbox = \App\Services\GeospatialService::boundingBox($lat, $lng, $radius);
$haversine = \App\Services\GeospatialService::haversineSql($lat, $lng, 'r.location_lat', 'r.location_long');

$requests = \Illuminate\Support\Facades\DB::table('requests AS r')
    ->whereBetween('r.location_lat', [$bbox['lat_min'], $bbox['lat_max']])
    ->whereBetween('r.location_long', [$bbox['lon_min'], $bbox['lon_max']])
    ->whereRaw("({$haversine}) <= ?", [$radius])
    ->select('r.id', 'r.status')
    ->get();

echo "Supplier location: $lat, $lng\n";
echo "Found requests:\n";
echo json_encode($requests, JSON_PRETTY_PRINT);

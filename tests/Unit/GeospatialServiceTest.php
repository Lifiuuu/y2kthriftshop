<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;
use App\Services\GeospatialService;

class GeospatialServiceTest extends TestCase
{
    /**
     * Test the Haversine distance calculation in the service.
     */
    public function test_calculate_distance()
    {
        $service = new GeospatialService();
        
        // Coordinates for Surabaya (Tunjungan Plaza)
        $lat1 = -7.262529;
        $lon1 = 112.740263;
        
        // Coordinates for Sidoarjo (Alun-alun)
        $lat2 = -7.447547;
        $lon2 = 112.718047;

        $distance = GeospatialService::haversineDistance($lat1, $lon1, $lat2, $lon2);

        // Distance should be around 20.7 km
        $this->assertGreaterThan(20, $distance);
        $this->assertLessThan(22, $distance);
    }
}

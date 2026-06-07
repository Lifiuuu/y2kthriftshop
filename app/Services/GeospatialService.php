<?php

namespace App\Services;

class GeospatialService
{
    private const EARTH_RADIUS_KM = 6371.0;
    private const RATE_PER_KM = 2000; // IDR per km
    public const MIN_DELIVERY_FEE = 5000; // IDR

    /**
     * Calculate Haversine distance between two coordinate pairs.
     *
     * @return float Distance in kilometers
     */
    public static function haversineDistance(
        float $lat1, float $lon1,
        float $lat2, float $lon2
    ): float {
        $lat1 = deg2rad($lat1);
        $lon1 = deg2rad($lon1);
        $lat2 = deg2rad($lat2);
        $lon2 = deg2rad($lon2);

        $dlat = $lat2 - $lat1;
        $dlon = $lon2 - $lon1;

        $a = sin($dlat / 2) ** 2
            + cos($lat1) * cos($lat2) * sin($dlon / 2) ** 2;

        $c = 2 * asin(sqrt($a));

        return self::EARTH_RADIUS_KM * $c;
    }

    /**
     * Compute the bounding-box deltas for a given radius.
     * Used as a fast pre-filter before exact Haversine calculation.
     *
     * @return array{lat_min: float, lat_max: float, lon_min: float, lon_max: float}
     */
    public static function boundingBox(float $lat, float $lon, float $radiusKm): array
    {
        $deltaLat = $radiusKm / 111.0;
        $deltaLon = $radiusKm / (111.0 * cos(deg2rad($lat)));

        return [
            'lat_min' => $lat - $deltaLat,
            'lat_max' => $lat + $deltaLat,
            'lon_min' => $lon - $deltaLon,
            'lon_max' => $lon + $deltaLon,
        ];
    }

    /**
     * Calculate the delivery fee in IDR.
     * Formula: ceil(distance_km) × store_delivery_fee_per_km
     */
    public static function deliveryFee(float $distanceKm, float $feePerKm = null): float
    {
        $rate = $feePerKm !== null ? $feePerKm : self::RATE_PER_KM;
        // If the store explicitly set a fee per km, use it (even if 0 means free).
        // For fallback when $feePerKm is not provided, we apply the MIN_DELIVERY_FEE.
        if ($feePerKm !== null) {
            return max(ceil($distanceKm) * $rate, 0);
        }
        return max(ceil($distanceKm) * $rate, self::MIN_DELIVERY_FEE);
    }

    /**
     * Build the Haversine SQL expression for use in raw DB queries.
     * Returns distance in km as a computed column alias "distance_km".
     *
     * @param float $lat Consumer/requester latitude
     * @param float $lon Consumer/requester longitude
     * @param string $latCol Store column name for latitude (e.g. 's.location_lat')
     * @param string $lonCol Store column name for longitude (e.g. 's.location_long')
     */
    public static function haversineSql(
        float $lat, float $lon,
        string $latCol = 'stores.location_lat',
        string $lonCol = 'stores.location_long'
    ): string {
        $R = self::EARTH_RADIUS_KM;
        $latRad = deg2rad($lat);

        return "({$R} * 2 * ASIN(SQRT(
            POWER(SIN((RADIANS({$latCol}) - {$latRad}) / 2), 2) +
            COS({$latRad}) * COS(RADIANS({$latCol})) *
            POWER(SIN((RADIANS({$lonCol}) - " . deg2rad($lon) . ") / 2), 2)
        )))";
    }
}

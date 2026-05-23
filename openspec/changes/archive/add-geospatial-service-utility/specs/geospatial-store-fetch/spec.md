## ADDED Requirements

### Requirement: Fetch nearby stores within farmer delivery capability
The system SHALL provide a `fetchNearbyRequestsForFarmer` function that calls the Supabase `get_nearby_stores` RPC to retrieve stores within a farmer's delivery capability radius.

The function SHALL accept `farmerLat: number`, `farmerLng: number`, and `deliveryCapabilityKm: number`.
The function SHALL return a `NearbyStore[]` array on success.
The function SHALL return an empty array `[]` and log an error message on RPC failure — it MUST NOT throw.

The return type `NearbyStore` SHALL extend the base `Store` interface with `distance_km: number` (required, not optional).

#### Scenario: Successful fetch within delivery range
- **WHEN** `fetchNearbyRequestsForFarmer(-6.9, 107.6, 30)` is called
- **THEN** the RPC `get_nearby_stores` is called with `{ user_lat: -6.9, user_lng: 107.6, radius_km: 30 }`
- **THEN** the function returns an array of `NearbyStore` objects each having a `distance_km` field

#### Scenario: No stores within range
- **WHEN** the RPC returns an empty array `[]`
- **THEN** the function returns `[]` without error

#### Scenario: RPC returns an error
- **WHEN** the Supabase RPC returns `{ data: null, error: { message: "..." } }`
- **THEN** the function logs `"Gagal memuat data terdekat: <error message>"` to console
- **THEN** the function returns `[]` without throwing

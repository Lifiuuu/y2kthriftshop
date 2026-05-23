## ADDED Requirements

### Requirement: Fetch nearby products by radius and category
The system SHALL provide a `fetchLocalProducts` function that calls the Supabase `get_nearby_products` RPC to retrieve products within a given radius of a geographic coordinate, with an optional category filter.

The function SHALL accept `lat: number`, `lng: number`, `maxRadius: number`, and an optional `selectedCategory?: string`.
The function SHALL pass `filter_category: null` to the RPC when `selectedCategory` is not provided.
The function SHALL return a `NearbyProduct[]` array on success.
The function SHALL return an empty array `[]` and log an error message on RPC failure — it MUST NOT throw.

The return type `NearbyProduct` SHALL extend the base `Product` interface with `distance_km: number` (required, not optional).

#### Scenario: Successful fetch without category filter
- **WHEN** `fetchLocalProducts(-6.2, 106.8, 10)` is called
- **THEN** the RPC `get_nearby_products` is called with `{ user_lat: -6.2, user_lng: 106.8, radius_km: 10, filter_category: null }`
- **THEN** the function returns an array of `NearbyProduct` objects each having a `distance_km` field

#### Scenario: Successful fetch with category filter
- **WHEN** `fetchLocalProducts(-6.2, 106.8, 5, "Sayuran")` is called
- **THEN** the RPC is called with `filter_category: "Sayuran"`
- **THEN** only products matching that category within radius are returned

#### Scenario: RPC returns an error
- **WHEN** the Supabase RPC returns `{ data: null, error: { message: "..." } }`
- **THEN** the function logs `"Gagal memuat produk terdekat: <error message>"` to console
- **THEN** the function returns `[]` without throwing

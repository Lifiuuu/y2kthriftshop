## Why

The AgriDirect marketplace needs to surface location-aware products and stores to users, but currently all geospatial data fetching is handled via the Laravel REST API. The Supabase RPC functions `get_nearby_products` and `get_nearby_stores` (Haversine-based) are already deployed and ready, but there is no dedicated TypeScript service layer to call them — leaving geospatial capabilities unused from the frontend.

## What Changes

- **New file** `lib/api/geospatial.ts` — a dedicated service utility module for all Supabase RPC geospatial calls.
- Exports `fetchLocalProducts(lat, lng, maxRadius, selectedCategory?)` — calls `get_nearby_products` RPC with optional category filter.
- Exports `fetchNearbyRequestsForFarmer(farmerLat, farmerLng, deliveryCapabilityKm)` — calls `get_nearby_stores` RPC scoped to a farmer's delivery range.
- Defines TypeScript interfaces `NearbyProduct` and `NearbyStore` that extend the base `Product` / `Store` types with a required `distance_km` field.
- Imports and reuses the shared `supabase` client from `lib/supabase.ts` (no new dependencies).

## Capabilities

### New Capabilities
- `geospatial-product-fetch`: Fetch nearby products from Supabase RPC with radius and optional category filter, returning typed `NearbyProduct[]`.
- `geospatial-store-fetch`: Fetch nearby stores from Supabase RPC within a farmer's delivery capability radius, returning typed `NearbyStore[]`.

### Modified Capabilities
<!-- None — existing REST API calls are unaffected. -->

## Impact

- **New file**: `frontend/lib/api/geospatial.ts`
- **No modifications** to existing `lib/api.ts` or `lib/supabase.ts`
- **Consumers**: Any page or component needing location-aware product/store lists (e.g., buyer discovery page, farmer dashboard) can import from this new module.
- **Dependencies**: None beyond the already-installed `@supabase/supabase-js` package.

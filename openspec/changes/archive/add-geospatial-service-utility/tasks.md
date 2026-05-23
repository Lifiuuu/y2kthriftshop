## 1. File & Directory Setup

- [x] 1.1 Create directory `frontend/lib/api/` if it does not already exist
- [x] 1.2 Create the new file `frontend/lib/api/geospatial.ts`

## 2. TypeScript Interfaces

- [x] 2.1 Import the `Product` and `Store` interfaces from `@/lib/api` (or re-define inline if circular imports arise)
- [x] 2.2 Define `NearbyProduct` interface — extends `Product` with `distance_km: number` (required)
- [x] 2.3 Define `NearbyStore` interface — extends `Store` with `distance_km: number` (required)

## 3. Core Implementation

- [x] 3.1 Import the shared `supabase` client from `@/lib/supabase`
- [x] 3.2 Implement `fetchLocalProducts(lat, lng, maxRadius, selectedCategory?)` — calls `get_nearby_products` RPC, passes `filter_category: selectedCategory || null`, returns `NearbyProduct[]` or `[]` on error
- [x] 3.3 Implement `fetchNearbyRequestsForFarmer(farmerLat, farmerLng, deliveryCapabilityKm)` — calls `get_nearby_stores` RPC, returns `NearbyStore[]` or `[]` on error
- [x] 3.4 Add `console.error` logging for both error branches (Indonesian message strings as specified)

## 4. Type Safety & Exports

- [x] 4.1 Ensure both functions are exported with `export const`
- [x] 4.2 Ensure `NearbyProduct` and `NearbyStore` interfaces are exported for consumer use
- [x] 4.3 Verify TypeScript compiles with no errors (`npx tsc --noEmit` in `frontend/`) — ✓ No new errors introduced

## 5. Verification

- [x] 5.1 Confirm `@/lib/supabase` import resolves correctly under `tsconfig.json` path aliases — ✓ `@/*` → `./` confirmed
- [ ] 5.2 Manually test `fetchLocalProducts` call in a page component to confirm RPC data returns with `distance_km` field
- [ ] 5.3 Manually test `fetchNearbyRequestsForFarmer` to confirm RPC data returns with `distance_km` field
- [ ] 5.4 Test error path by temporarily using an invalid RPC name and confirm empty array is returned with console log

## MODIFIED Requirements

### Requirement: Fetch nearby products by radius and category
The Consumer Catalog Page (`dashboard/page.tsx`) SHALL use `fetchLocalProducts` from `@/lib/api/geospatial` (not `api.products.list` from the Laravel REST client) to load products.

The page SHALL pass the user's current coordinates, the selected radius (km), and the selected category (or `undefined` when "Semua" is selected) to `fetchLocalProducts`.
The page products state SHALL be typed as `NearbyProduct[]` to guarantee the `distance_km` field is present.
The distance badge on each product card SHALL display the `distance_km` value from the RPC result, formatted to 1 decimal place.
The radius selector SHALL cause a re-fetch from the RPC every time its value changes.
The category filter SHALL cause a re-fetch from the RPC every time its value changes, passing `undefined` to the RPC when "Semua" is selected (meaning no category filter).

#### Scenario: Successful fetch without category filter
- **WHEN** the page loads and user location is available with default radius 10 km and category "Semua"
- **THEN** `fetchLocalProducts(lat, lng, 10, undefined)` is called
- **THEN** each product card shows its `distance_km` value in the distance badge

#### Scenario: Radius changed by user
- **WHEN** the user selects "25 km" from the radius dropdown
- **THEN** `fetchLocalProducts(lat, lng, 25, currentCategory)` is called
- **THEN** the product grid re-renders with results filtered to 25 km radius

#### Scenario: Category filter applied
- **WHEN** the user clicks "Sayur" category button
- **THEN** `fetchLocalProducts(lat, lng, radius, "Sayur")` is called
- **THEN** only products in the "Sayur" category within radius are shown

#### Scenario: "Semua" category selected
- **WHEN** the user clicks "Semua" category button
- **THEN** `fetchLocalProducts(lat, lng, radius, undefined)` is called
- **THEN** products from all categories within radius are shown

#### Scenario: RPC returns an error
- **WHEN** the Supabase RPC call fails
- **THEN** the product grid shows the empty-state "Tidak ada produk ditemukan" UI
- **THEN** no error is thrown to the UI (error is handled inside `fetchLocalProducts`)

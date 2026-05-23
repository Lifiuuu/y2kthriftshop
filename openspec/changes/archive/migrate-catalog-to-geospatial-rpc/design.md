## Context

`frontend/app/dashboard/page.tsx` is the Consumer Catalog Page — the primary product discovery surface for buyers in AgriDirect. It currently uses the centralized REST client (`api.products.list`) to fetch products from the Laravel backend with `lat`, `long`, and `radius` query params. However, the Laravel endpoint does not perform Haversine calculations server-side, so it does not return a `distance_km` field. The product cards attempt to render `product.distance_km?.toFixed(1)` but always get `undefined`, and the radius filter has no real effect on which products are shown.

The Supabase geospatial layer (`lib/api/geospatial.ts`) introduced in the previous change provides `fetchLocalProducts`, which calls the `get_nearby_products` Postgres RPC. This RPC performs the Haversine calculation in-database and returns a `distance_km` column on every row.

## Goals / Non-Goals

**Goals:**
- Fix the distance badge so it shows real km values from the Supabase RPC.
- Fix the radius filter so changing it actually filters the dataset server-side.
- Update the `products` state type to `NearbyProduct[]` for full type safety.
- Keep the change surgical — one file, minimal diff, zero UI regressions.

**Non-Goals:**
- Refactoring the Laravel `products.list` endpoint — it may still be used by other pages.
- Changing the `handleAddToCart` logic or any JSX.
- Adding caching, pagination, or infinite scroll — out of scope.
- Fixing the 7 pre-existing TypeScript errors in unrelated files.

## Decisions

### 1. Replace `api.products.list` entirely with `fetchLocalProducts` — no dual-fetch
The current implementation uses `api.products.list` with geolocation params. Rather than fetching from both the REST API and Supabase and merging, we replace the call outright. The Supabase RPC returns a superset of the data the REST call returned (`NearbyProduct` extends `Product`), so no data is lost.

*Alternative considered*: Keep the REST call as a fallback when Supabase fails — rejected because `fetchLocalProducts` already returns `[]` on error with a console log, and the empty-state UI handles this gracefully.

### 2. Change state type: `Product[]` → `NearbyProduct[]`
`NearbyProduct` extends `Product` with `distance_km: number` (required). Since `handleAddToCart` accepts `Product` and `NearbyProduct` is a structural subtype of `Product`, no type errors are introduced at call sites. This change makes the type system enforce that `distance_km` is always present.

### 3. Remove `api` import but keep `Product` import check
After the migration, `api` is no longer used in this file. The `Product` type may also become unused if `NearbyProduct` covers all explicit type annotations — the implementation should remove any unused imports to keep the file clean.

### 4. Category passed as `undefined` (not `'Semua'`) for "all categories"
The RPC `get_nearby_products` accepts `filter_category: null` to mean "no filter". The `fetchLocalProducts` wrapper converts `undefined` → `null` internally via `selectedCategory || null`. So passing `undefined` when `category === 'Semua'` is the correct interface.

## Risks / Trade-offs

- **Direct Supabase DB call from client** → This bypasses the Laravel API layer. The Supabase anon key used has RLS policies in place; the `get_nearby_products` RPC must be accessible to the anon role. Mitigation: verify RPC is granted to anon/authenticated role in Supabase dashboard.
- **No loading skeleton on re-filter** → `setIsLoading(true)` is called at the start of each fetch, so the skeleton grid already shows during radius/category changes. No change needed.
- **`userLoc!` non-null assertion** → The fetch is only triggered after `userLoc` is set (guarded by `if (userLoc)` in the useEffect). The `!` assertion in `fetchLocalProducts(userLoc!.lat, ...)` is safe.

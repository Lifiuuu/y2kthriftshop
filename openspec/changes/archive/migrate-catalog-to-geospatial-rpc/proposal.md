## Why

The Consumer Catalog Page (`frontend/app/dashboard/page.tsx`) currently fetches products through the Laravel REST API (`api.products.list`), which does not return a `distance_km` field. As a result, the radius filter slider has no effect on results and the distance badge on each product card always renders blank/undefined. The Supabase geospatial RPC layer (`fetchLocalProducts` from `@/lib/api/geospatial`) is now available and returns `distance_km` natively — this change migrates the page to use it.

## What Changes

- **Remove** the import of `api` from `@/lib/api` in `dashboard/page.tsx` (the REST API client is no longer needed for product fetching on this page).
- **Add** import of `fetchLocalProducts` and `NearbyProduct` from `@/lib/api/geospatial`.
- **MODIFIED** — State type: `useState<Product[]>([])` → `useState<NearbyProduct[]>([])`.
- **MODIFIED** — `fetchProducts` function body: replace `api.products.list(params)` call with `fetchLocalProducts(lat, lng, radius, category)` call.
- The `handleAddToCart` and all JSX/UI remain **unchanged** — `NearbyProduct` is a superset of `Product` so no downstream type errors are introduced.

## Capabilities

### New Capabilities
<!-- None — geospatial fetching itself is already defined in the previous change. -->

### Modified Capabilities
- `geospatial-product-fetch`: The Consumer Catalog Page is now a consumer of this capability. The requirement that `distance_km` is correctly surfaced in the product card UI is now exercised end-to-end.

## Impact

- **Modified file**: `frontend/app/dashboard/page.tsx`
- **No new dependencies** — `@/lib/api/geospatial` was added in the previous change.
- **Removed dependency**: `api` (REST client) is no longer imported for product listing on this page. The `Product` type import may also be removable if `NearbyProduct` covers all usages.
- **Affected UX**: Radius filter now works correctly; distance badge now shows real km values.

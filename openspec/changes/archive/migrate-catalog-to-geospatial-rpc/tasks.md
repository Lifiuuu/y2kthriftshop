## 1. Imports

- [x] 1.1 Add `import { fetchLocalProducts, NearbyProduct } from '@/lib/api/geospatial'` to `frontend/app/dashboard/page.tsx`
- [x] 1.2 Remove `api` from the `@/lib/api` import (it is no longer used for product fetching)
- [x] 1.3 Remove the `Product` type from the `@/lib/api` import if it is no longer referenced directly (NearbyProduct replaces it)

## 2. State Type Update

- [x] 2.1 Change `useState<Product[]>([])` → `useState<NearbyProduct[]>([])` for the `products` state

## 3. fetchProducts Rewrite

- [x] 3.1 Replace the entire `fetchProducts` function body with the new implementation that calls `fetchLocalProducts(userLoc!.lat, userLoc!.lng, radius, selectedCat)`
- [x] 3.2 Set `selectedCat` to `undefined` when `category === 'Semua'`, otherwise use `category`
- [x] 3.3 Ensure `setIsLoading(true)` / `setIsLoading(false)` are correctly placed in try/finally
- [x] 3.4 Ensure the catch block logs `"Error fetching products:"` to console (no rethrow)

## 4. Type Check

- [x] 4.1 Run `npx tsc --noEmit` in `frontend/` and confirm no new type errors are introduced by this change — ✓ Zero new errors
- [x] 4.2 Confirm `handleAddToCart` still type-checks correctly — ✓ Updated to `NearbyProduct` (superset of Product)

## 5. Verification

- [ ] 5.1 Open the Consumer Catalog Page in the browser — confirm distance badges show numeric km values
- [ ] 5.2 Change the radius dropdown and confirm the product list re-fetches and updates
- [ ] 5.3 Select a category (e.g., "Sayur") and confirm only products of that category are shown
- [ ] 5.4 Select "Semua" and confirm all categories are returned

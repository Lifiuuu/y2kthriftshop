## Why

Currently, the shopping cart logic attempts to group items by store using `item.product.store_id` and `item.product.store_name`. However, if products are added from geospatial searches (Supabase RPCs), they might have slightly different property mappings (or are nested differently), causing `store_id` to evaluate as `undefined`. When this happens, all products fall back to an 'unknown' key and a generic 'Toko' name, destroying the intended Shopee-style grouping UI.

## What Changes

- Modify `app/dashboard/keranjang/page.tsx` grouping logic in `useMemo`.
- Ensure it defensively reads `store_name` and `store_id`. We will use fallback logic like `(item.product as any).store_name || item.product.store_name || 'Toko'` to ensure compatibility across standard API responses and RPC responses.
- Guarantee that `Object.entries(groupedItems)` accurately reflects unique stores, rendering a dedicated header and item list for each store.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `cart-selection`: Enhances the robustness of the store grouping logic so the cart UI operates perfectly regardless of where the product was populated from.

## Impact

- `app/dashboard/keranjang/page.tsx`: Modifying the `groupedItems` reducer logic to be more resilient to product property variances.

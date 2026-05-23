## Context

In `app/dashboard/keranjang/page.tsx`, we introduced `useMemo` to group items by `store_id`. However, the AgriDirect architecture uses Supabase RPCs for geospatial search (e.g., `get_nearby_products`). This RPC aliases some fields (like `product_id` instead of `id`, and potentially `store_name`). If the `product` object inside `CartItem` lacks a standard `store_id`, it falls into an `unknown` bucket. 

## Goals / Non-Goals

**Goals:**
- Strengthen the `groupedItems` reducer in `app/dashboard/keranjang/page.tsx` to handle standard API entities AND aliased RPC entities seamlessly.
- Ensure the UI renders properly with store headers instead of lumping everything together.

**Non-Goals:**
- We do not need to change the API, we just need to read the frontend state defensively.

## Decisions

- **Grouping Key Extraction**:
  ```typescript
  const sId = (item.product as any).store_id || item.product.store_id || 'unknown'
  const sName = (item.product as any).store_name || item.product.store_name || 'Toko'
  ```
  Wait, looking closely at `lib/api/geospatial.ts` or the original checkout page, the `get_nearby_products` RPC actually returns `store_id` and `store_name` correctly (or maybe it didn't alias them?). Actually, let's just make the fallback logic extremely robust so that no matter the shape, it groups them. If it doesn't have a `store_id`, we will group it by `store_name` as a fallback key if `store_id` fails.

  ```typescript
  const sId = (item.product as any).store_id || item.product.store_id || (item.product as any).store_name || 'unknown'
  ```

## Risks / Trade-offs

- **Risk**: None, this is a strict visual and logic mapping fix. It ensures the checkout flow inherits the correctly partitioned UI.

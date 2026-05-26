## Context

The `CartContext.tsx` uses `i.product.id === product.id` to determine uniqueness. When the Supabase RPC `get_nearby_products` returns `product_id` instead of `id`, the `product.id` evaluated in context is `undefined`. Consequently, `undefined === undefined` matches every incoming product to the first item added to the cart, causing catastrophic overwrites.

## Goals / Non-Goals

**Goals:**
- Implement a defensive ID extraction method in `contexts/CartContext.tsx` across `addItem`, `removeItem`, and `updateQuantity`.
- Ensure `app/dashboard/keranjang/page.tsx` logs the cart contents for temporary visual debugging.

**Non-Goals:**
- We do not need to change the global UI design, as the UI grouping logic was already fortified in `fix-cart-grouping`.

## Decisions

- **Defensive ID Mapping**:
  ```typescript
  const getProductId = (p: any) => p.product_id || p.id;
  ```
  This will be applied when checking existing items:
  ```typescript
  const inId = getProductId(product);
  const existing = prev.find(i => getProductId(i.product) === inId);
  ```

## Risks / Trade-offs

- **Risk**: None. This strictly solves a javascript reference flaw caused by loosely typed objects crossing boundaries.

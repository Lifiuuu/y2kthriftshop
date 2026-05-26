## Why

Currently, the `CartContext.tsx` assumes that all incoming products will have a strictly defined `id` property. When products are fetched from geospatial RPCs, they may instead have a `product_id` property, leaving `id` as `undefined`. Consequently, when comparing `i.product.id === product.id`, the logic evaluates `undefined === undefined` (which is true), mistakenly thinking every subsequent new product is identical to the first product added. This causes items from different stores to simply overwrite or increment the quantity of the initial item, leading to a broken cart state.

## What Changes

- Modify `contexts/CartContext.tsx` to handle product IDs defensively. We will check `const pId = (product as any).product_id || product.id` and compare it accurately to prevent overwriting unique items.
- Ensure the Cartesian map functions inside `updateQuantity` and `removeItem` also use this defensive ID extraction.
- Add a temporary `console.log` in `app/dashboard/keranjang/page.tsx` for debugging state persistence.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `cart-selection`: Ensures that the underlying state management is bulletproof against diverse API shapes, allowing the multi-store checkout to function with correct data.

## Impact

- `contexts/CartContext.tsx`: The cart will accurately track and distinguish products regardless of whether their identifier is named `id` or `product_id`.

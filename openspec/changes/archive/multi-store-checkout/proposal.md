## Why

The current shopping cart and checkout architecture is heavily restricted to single-store purchases. A user cannot add items from different stores to their cart without receiving an error, and the checkout page logic expects only a single `store_id` payload to be submitted. To provide a modern marketplace experience (similar to Shopee), users should be able to check out items from multiple stores in a single seamless flow.

## What Changes

- **Modify `CartContext.tsx`**: Remove the validation block inside the `addItem` function that prevents adding products from different `store_id`s. The cart will now freely hold items from multiple stores.
- **Refactor `checkout/page.tsx`**: 
  - Group checkout items by `store_id`.
  - Update the UI to display order summaries grouped by store, including per-store delivery fee calculations.
  - Calculate the Grand Total as the sum of all item prices and all delivery fees across the grouped stores.
  - Rewrite `handleCheckout` to use `Promise.all` to concurrently submit multiple order creation payloads (one payload per `store_id`).

## Capabilities

### New Capabilities
- `multi-store-checkout`: Allows the system to process concurrent order creation across multiple stores in a single user action.

### Modified Capabilities
- `cart-selection`: The previously added cart selection logic will inherently be enhanced because the cart can now hold items from diverse stores simultaneously.

## Impact

- `contexts/CartContext.tsx`: The single-store constraint will be permanently removed. The global `storeId` and `storeName` states may become obsolete or unused.
- `app/dashboard/checkout/page.tsx`: Significant structural changes to render a list of grouped store checkouts and submit a batched array of requests to `api.orders.create`.

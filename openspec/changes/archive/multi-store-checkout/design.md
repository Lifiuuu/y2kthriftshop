## Context

The previous refactoring allowed selecting arbitrary items in the cart, but the global cart and checkout page themselves were fundamentally designed for single-store checks. Currently, `CartContext` forcibly blocks users from adding products if `product.store_id !== globalStoreId`. Furthermore, `checkout/page.tsx` blindly creates a single order for the entire checkout payload. We must adapt the checkout component to loop over stores and map out the UI and API payload accordingly.

## Goals / Non-Goals

**Goals:**
- Completely remove the single-store block in `CartContext`.
- Refactor `checkout/page.tsx` to structurally group items by `store_id`.
- Calculate isolated `distanceKm` and `deliveryFee` metrics per store.
- Execute a batched creation via `Promise.all` calling `api.orders.create` for each store's subset of products.

**Non-Goals:**
- Modifying the backend Laravel API to accept a single batched multi-store payload. Instead, we will simulate multi-store checkout from the frontend by executing concurrent network requests to the existing order creation endpoint.
- Handling partial failures robustly in this iteration (if one order succeeds and one fails, we will redirect to the general orders page and let the user view what went through).

## Decisions

- **Store Data Fetching**: We need to fetch the Store details for *each* unique `store_id` present in the checkout list. We will use `Promise.all` with `api.stores.get()` to resolve a list of stores to calculate distances.
- **Delivery Calculation**: The total delivery fee will be the sum of the delivery fees of each store calculation. The `grandTotal` will simply be `localTotalPrice + sumOfDeliveryFees`.
- **Checkout Submission**: 
  ```typescript
  const orderPromises = Object.entries(groupedItems).map(([storeId, storeItems]) => {
     // ... construct payload for this specific store
     return api.orders.create(payload);
  });
  const results = await Promise.all(orderPromises);
  // redirect to `/dashboard/pesanan`
  ```
- **Post-Checkout Redirection**: Because multiple order IDs will be generated, redirecting to a single order details page (`/dashboard/pesanan/[id]`) is no longer viable. We will redirect the user to the main order history page (`/dashboard/pesanan`).

## Risks / Trade-offs

- **Risk**: Partial failure during `Promise.all` if one order request succeeds and the other fails (e.g., due to stock issues).
- **Mitigation**: We will wrap the submission inside a Try-Catch block. While we don't have atomic rollback across the API requests from the frontend, redirecting the user to `/dashboard/pesanan` ensures they see precisely which orders succeeded.

## Why

Currently, the shopping cart page assumes that a user will checkout everything in their cart at once. To provide a modern e-commerce experience (similar to Shopee), users must be able to selectively choose which items or stores they want to proceed to checkout with.

## What Changes

- Implement a 3-tier checkbox system: per-item, per-store, and "Select All" in the cart page.
- Group cart items visually by store.
- Recalculate the order summary (Subtotal, Total Items) dynamically based strictly on selected items.
- Implement a sticky bottom action bar for mobile and desktop for quick checkout access.
- Modify the checkout routing to pass the selected item IDs (via URL query params) to the checkout page.

## Capabilities

### New Capabilities
- `cart-selection`: Allow consumers to selectively pick items in their cart for checkout.

### Modified Capabilities
- (None)

## Impact

- `app/dashboard/keranjang/page.tsx`: A complete UI and local state overhaul to support selection and sticky summary.
- Checkout flow: The checkout page will need to be capable of reading `?selected=` query parameters to filter the global cart items.

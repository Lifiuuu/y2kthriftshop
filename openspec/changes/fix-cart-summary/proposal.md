## Why

Currently, the Cart Page order summary calculates total prices based on incorrectly filtered items due to the mismatch between strictly typed `item.product.id` and the contextually captured `productId` (which may be `product_id`). This causes the checkbox selections to be ignored in the math calculation. Furthermore, the UI lacks a visual breakdown of the explicitly checked items, rendering it confusing for users checking out multiple stores simultaneously.

## What Changes

- Modify `selectedItemsDetails` in `app/dashboard/keranjang/page.tsx` to use the robust `productId` extraction map, guaranteeing that it mirrors exactly what the checkbox handlers push to state.
- Update the "Ringkasan Belanja" sidebar to dynamically iterate through `selectedItemsDetails` (or a grouped variant of it) to display the micro-breakdown list (quantity, name, price) of exactly what the user selected.
- Ensure the checkout redirection button maintains its accurate array bounds based on the active selection.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `cart-selection`: Enhances the visual feedback loop of the cart by adding reactive breakdown calculations linked explicitly to multi-store checkouts.

## Impact

- `app/dashboard/keranjang/page.tsx`: The sidebar summary rendering block.

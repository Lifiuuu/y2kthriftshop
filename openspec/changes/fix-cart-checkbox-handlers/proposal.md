## Why

While the `selectedItemsDetails` filter logic was corrected in the previous task, the batch checkbox handlers ("Select All" and "Store Header Checkbox") are still pushing the `undefined` strict `item.product.id` into the `selectedItemIds` array. This causes those specific batch selections to fail silently, resulting in an empty summary box (0 Barang / Rp0) when toggled.

## What Changes

- Update `handleToggleStore` to map items using the robust defensive ID (`product_id || id`) instead of strict `product.id`.
- Update `handleToggleAll` to use the same robust ID extraction.
- Apply defensive ID extraction to the initial render-check loops for `isStoreAllSelected`.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `cart-selection`: Fixes the batch selection checkboxes (store level and global level) for geospatial products.

## Impact

- `app/dashboard/keranjang/page.tsx`: The batch checkbox handler functions.

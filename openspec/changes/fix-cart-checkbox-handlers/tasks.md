## 1. Fix Batch Handlers

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, locate `handleToggleStore`.
- [x] 1.2 Modify `storeItems` to map `i => (i.product as any).product_id || i.product.id`.
- [x] 1.3 Locate `handleToggleAll`.
- [x] 1.4 Modify `setSelectedItemIds` payload to map `i => (i.product as any).product_id || i.product.id`.

## 2. Fix Initial Store State Checks

- [x] 2.1 Locate the `Object.entries(groupedItems).map(([storeId, storeData]) => {` loop inside the return statement.
- [x] 2.2 Modify `storeItemIds` to map `i => (i.product as any).product_id || i.product.id`.

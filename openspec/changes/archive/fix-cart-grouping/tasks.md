## 1. Fix Grouping Logic in Cart Page

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, locate the `groupedItems` calculation inside `useMemo`.
- [x] 1.2 Update the `sId` extraction to be extremely defensive: `const sId = (item.product as any).store_id || item.product.store_id || (item.product as any).store_name || item.product.store_name || 'unknown'`.
- [x] 1.3 Update the `storeName` extraction identically: `(item.product as any).store_name || item.product.store_name || 'Toko'`.

## 2. Verification

- [x] 2.1 Verify that the UI renders the multiple stores accurately without lumping them together. (By code inspection).

## 1. Fix Cart Summary Filter

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, locate the `selectedItemsDetails` filter logic.
- [x] 1.2 Update the filter block to use the defensive ID: `const pId = (i.product as any).product_id || i.product.id; return selectedItemIds.includes(pId);`.

## 2. Implement Sidebar Breakdown UI

- [x] 2.1 Navigate to the `Sidebar Summary` block (`<h3 className="text-lg font-bold mb-4">Ringkasan Belanja</h3>`).
- [x] 2.2 Above the "Total Harga" row, map over `selectedItemsDetails` to display a list of selected items (quantity, truncated name, price).
- [x] 2.3 Verify the math equations `totalSelectedPrice` and `totalSelectedCount` re-render dynamically as checkboxes change.

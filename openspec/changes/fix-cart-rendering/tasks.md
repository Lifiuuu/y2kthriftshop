## 1. Fix Cart Component Rendering Loop

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, navigate to the `storeItems.map((item, index) => {` block.
- [x] 1.2 Modify `isSelected` to use the robust ID: `selectedItemIds.includes(productId)`.
- [x] 1.3 Modify the `key` property of the top-level `div` to ensure it is distinct and non-overlapping: `key={\`cart-item-\${productId || 'undef'}-\${index}\`}`.
- [x] 1.4 Update the checkbox `onClick` to pass `productId`: `onClick={() => handleToggleItem(productId)}`.
- [x] 1.5 Update the decrement `onClick` to pass `productId`: `onClick={() => updateQuantity(productId, item.quantity - 1)}`.
- [x] 1.6 Update the increment `onClick` to pass `productId`: `onClick={() => updateQuantity(productId, item.quantity + 1)}`.
- [x] 1.7 Update the remove `onClick` to pass `productId`: `onClick={() => removeItem(productId)}`.

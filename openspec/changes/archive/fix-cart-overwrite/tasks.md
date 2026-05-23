## 1. Fix CartContext.tsx ID Comparison

- [x] 1.1 In `contexts/CartContext.tsx`, locate the `addItem` function.
- [x] 1.2 Modify `prev.find` and `prev.map` to compare `((i.product as any).product_id || i.product.id) === ((product as any).product_id || product.id)`.
- [x] 1.3 Update `removeItem` and `updateQuantity` to use the same fallback comparison logic.

## 2. Add Temporary Debugging

- [x] 2.1 In `app/dashboard/keranjang/page.tsx`, add `console.log("Current Cart Items:", items)` inside the render cycle.

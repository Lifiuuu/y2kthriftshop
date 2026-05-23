## Context

While `CartContext` has been successfully updated to correctly insert unique cart items, the frontend rendering in `app/dashboard/keranjang/page.tsx` still has blindspots. Items passed into UI event handlers (`updateQuantity`, `removeItem`) are erroneously passing `item.product.id` (which resolves to `undefined` for RPC products). In addition, mapping keys might overlap if identifiers are undefined, causing React to swallow subsequent DOM nodes.

## Goals / Non-Goals

**Goals:**
- Fix the click handlers in the Cart UI to extract and pass the robust `productId`.
- Hardcode the React `key` iterator to rely strictly on `productId || index` combined with a salt (e.g., \`item-\${index}\`) so it never triggers DOM deduplication accidentally.
- Ensure the checkbox handler `handleToggleItem` receives the correct robust ID.

## Decisions

- **Robust React Keys**:
  ```tsx
  const productId = (item.product as any).product_id || item.product.id
  // Usage: <div key={`cart-item-${productId || index}-${index}`} ...>
  ```
- **Robust Handler Injection**:
  ```tsx
  <button onClick={() => updateQuantity(productId, item.quantity + 1)}>
  <button onClick={() => removeItem(productId)}>
  <button onClick={() => handleToggleItem(productId)}>
  ```
  This immediately links the UI actions to the CartContext definitions patched previously.

## Risks / Trade-offs

- **Risk**: Minimal. This simply normalizes the variable sent from the iteration closure to the context providers.

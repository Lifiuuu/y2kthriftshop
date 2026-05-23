## Context

The UI calculates the order summary by matching the strictly typed `i.product.id` against `selectedItemIds`. Since geospatial products have undefined `id` properties initially, the filter silently drops everything, breaking the summation and rendering empty arrays to any summary display elements.

## Goals / Non-Goals

**Goals:**
- Repair the `selectedItemsDetails` filter to use the robust `(i.product as any).product_id || i.product.id` map.
- Integrate an item iteration block into the right sidebar summary that displays all products actively matched within `selectedItemsDetails`.
- Retain the exact same implementation behavior for the sticky mobile footer.

**Non-Goals:**
- We are not changing how taxes or discounts are managed, just rendering existing logic reliably.

## Decisions

- **Summary Breakdown Display**:
  In the right sidebar (`hidden lg:block w-80 shrink-0`), we will iterate over `selectedItemsDetails`. For brevity and clarity, we'll render a slim row containing quantity, name (truncated), and subprice.
  ```tsx
  {selectedItemsDetails.map((item, index) => (
    <div key={index} className="flex justify-between text-sm mb-2">
      <div className="flex gap-2 text-gray-600">
        <span className="font-semibold">{item.quantity}x</span>
        <span className="truncate max-w-[120px]">{item.product.name}</span>
      </div>
      <span className="font-semibold text-gray-700">Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}</span>
    </div>
  ))}
  ```

## Risks / Trade-offs

- **Risk**: Minimal. Updates the mapping layer without modifying backend interactions.

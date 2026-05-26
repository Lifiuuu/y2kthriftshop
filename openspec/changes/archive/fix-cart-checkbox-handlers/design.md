## Context

The previous fix successfully modified `selectedItemsDetails` to use `pId`, but it missed the batch toggles (`handleToggleStore` and `handleToggleAll`). These handlers extract `i.product.id` and push it to `selectedItemIds`. If `id` is `undefined`, it breaks the tracking logic, which ripples down to the summary variables and disables the rendering of "Ringkasan Belanja" since `selectedItemIds.includes(pId)` fails.

## Goals / Non-Goals

**Goals:**
- Patch the batch selection checkbox functions so they extract the defensive `product_id || id` attribute.

## Decisions

- **Store Toggle**:
  ```tsx
  const handleToggleStore = (storeId: string) => {
    const storeItems = groupedItems[storeId].items.map(i => (i.product as any).product_id || i.product.id)
  ```
- **Global Toggle**:
  ```tsx
  const handleToggleAll = () => {
    if (selectedItemIds.length === items.length) {
      setSelectedItemIds([])
    } else {
      setSelectedItemIds(items.map(i => (i.product as any).product_id || i.product.id))
    }
  }
  ```
- **Initial Store Selected State**:
  ```tsx
  const storeItemIds = storeItems.map(i => (i.product as any).product_id || i.product.id)
  const isStoreAllSelected = storeItemIds.every(id => selectedItemIds.includes(id))
  ```

## Risks / Trade-offs

- **Risk**: None, this is purely standardizing the variable schema across the component footprint.

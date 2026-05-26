## 1. UI Refactoring & State

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, initialize `const [selectedItemIds, setSelectedItemIds] = useState<string[]>([])`.
- [x] 1.2 Refactor the UI to group items by `store_id` (create a grouped object derived from `items`).
- [x] 1.3 Add standard item checkboxes and toggle functions.
- [x] 1.4 Add store-level checkboxes that toggle all items inside a store.

## 2. Dynamic Recalculation

- [x] 2.1 Update the `subtotal` calculation to only sum prices of items whose `id` exists in `selectedItemIds`.
- [x] 2.2 Update the `totalItems` calculation similarly.

## 3. Sticky Bottom Action Bar

- [x] 3.1 Implement a sticky `div` at the bottom of the screen (`fixed bottom-0 left-0 right-0`).
- [x] 3.2 Add the "Pilih Semua" (Select All) checkbox to this bar.
- [x] 3.3 Render the total price and a "Lanjut Checkout (N)" button.
- [x] 3.4 Disable the checkout button if `selectedItemIds.length === 0`.
- [x] 3.5 Ensure main page container has `pb-32` padding so it isn't hidden by the footer.

## 4. Checkout Navigation

- [x] 4.1 Update the checkout button `onClick` handler to use `router.push('/dashboard/checkout?selected=' + selectedItemIds.join(','))`.
- [x] 4.2 In `app/dashboard/checkout/page.tsx`, read the `?selected=` query param using `useSearchParams`.
- [x] 4.3 Filter the checkout display to only show items that are present in the `selected` query array.

## 1. Remove Single-Store Restriction in CartContext

- [x] 1.1 In `contexts/CartContext.tsx`, locate the `addItem` function.
- [x] 1.2 Remove the validation logic that blocks adding products if `storeId && storeId !== product.store_id`.
- [x] 1.3 Ensure the `addItem` function still sets `storeId` and `storeName` initially if needed (though it's effectively obsolete, keep it to prevent breaking other UI temporarily if used), or fully deprecate `storeId`/`storeName` from the context if safe. (Safest is to leave it but remove the block).

## 2. Group Checkout Items by Store

- [x] 2.1 In `app/dashboard/checkout/page.tsx`, take the filtered `checkoutItems` and group them by `store_id` (create a `groupedItems` object `Record<string, { storeName: string, items: CartItem[] }>`).
- [x] 2.2 Change the state variables for store distances to support a Map or Object: `const [storeDistances, setStoreDistances] = useState<Record<string, number>>({})`.
- [x] 2.3 Modify the `useEffect` hook to fetch `api.stores.get()` concurrently for each unique `store_id` in the `groupedItems` via `Promise.all`.
- [x] 2.4 Calculate the distance and set it in `storeDistances`.

## 3. Update Checkout UI & Delivery Calculations

- [x] 3.1 Calculate the total delivery fee by iterating over the `groupedItems`, determining the distance from `storeDistances[storeId]`, and summing the costs (Math.max(Math.ceil(distance) * 2000, 5000)).
- [x] 3.2 Update the "Ringkasan Pesanan" UI to render the items grouped under their respective Store Names.
- [x] 3.3 Display the delivery fee per store in the breakdown, and update the Grand Total to use the summed delivery fees.

## 4. Multi-Store API Submission

- [x] 4.1 Update `handleCheckout` to iterate over `Object.entries(groupedItems)`.
- [x] 4.2 For each store, construct an order payload.
- [x] 4.3 Call `api.orders.create(payload)` for each and wrap them in a `Promise.all`.
- [x] 4.4 After successful submission, call `clearCart()` (or optionally only remove the checked out items from context).
- [x] 4.5 Navigate the user to `/dashboard/pesanan` instead of a single order detail page.

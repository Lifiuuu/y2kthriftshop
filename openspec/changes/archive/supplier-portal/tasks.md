## 1. Supplier Dashboard Updates

- [x] 1.1 Update `app/supplier/dashboard/page.tsx` to check if the authenticated supplier has a registered store.
- [x] 1.2 Implement the empty state UI ("Daftarkan toko Anda untuk mulai berjualan") with a CTA button redirecting to `/supplier/toko-saya`.
- [x] 1.3 Remove all wallet, saldo, and "Dompet Digital" elements from the dashboard UI.
- [x] 1.4 Ensure the analytics render properly only when the store exists.

## 2. Supplier Order Listing

- [x] 2.1 Create the `app/supplier/pesanan/page.tsx` page layout.
- [x] 2.2 Implement data fetching using `api.orders.supplierList()` to display only the supplier's orders.
- [x] 2.3 Render the list of orders with their current statuses.

## 3. Supplier Order Details & Workflow

- [x] 3.1 Create the `app/supplier/pesanan/[id]/page.tsx` page layout.
- [x] 3.2 Implement detailed order data fetching using `api.orders.get(id)`.
- [x] 3.3 Add the "Dikemas" (process order) button logic that automatically advances the status directly to `shipped` (Dikirim).
- [x] 3.4 Implement the QR code generation feature (using `api.qrserver.com` or an existing library) that encodes the `delivery_barcode`.
- [x] 3.5 Ensure the QR code is only rendered when the order status is `shipped`.

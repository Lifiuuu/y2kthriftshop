## 1. Order List Page (`app/dashboard/pesanan/page.tsx`)

- [x] 1.1 Create the basic component structure and define local state for the active tab (`activeTab`).
- [x] 1.2 Implement the horizontal scrolling tab bar using Tailwind CSS and `lucide-react` icons.
- [x] 1.3 Add API fetch logic inside `useEffect` using `api.orders.list()`.
- [x] 1.4 Add client-side filtering logic based on `activeTab` and order statuses.
- [x] 1.5 Render the list of filtered orders, displaying store name, status badge, total price, and a "Lihat Rincian" link to the order detail page.

## 2. Order Detail Page (`app/dashboard/pesanan/[id]/page.tsx`)

- [x] 2.1 Replace the current placeholder code with a new structure that fetches order details using `api.orders.get(id)`.
- [x] 2.2 Implement the "Order Status Stepper" UI component (Pesanan Dibuat -> Dibayar -> Dikemas -> Dikirim -> Selesai).
- [x] 2.3 Add conditional rendering for the Map: if `status === 'shipped'`, dynamically import and display the `MapPicker` with courier/store coordinates.
- [x] 2.4 Render the delivery address, payment method, and complete itemized list with subtotal and grand total.
- [x] 2.5 Add actionable UI elements: "Bayar Sekarang" button for unpaid orders and a red alert for cancelled orders.

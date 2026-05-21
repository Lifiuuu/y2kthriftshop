## ADDED Requirements

### Requirement: Add to Cart
The system SHALL allow an authenticated consumer to add one or more products to a shopping cart. The cart SHALL be stored client-side (React state + localStorage) and SHALL persist across page navigations within the session. A consumer SHALL only be able to add products from a single store per cart; attempting to add a product from a different store SHALL prompt a warning and offer to clear the existing cart.

#### Scenario: Product added to cart
- **WHEN** a consumer clicks "Tambah ke Keranjang" on a product card with stock > 0
- **THEN** the system SHALL add the product to the cart with quantity = 1 and update the cart icon badge count

#### Scenario: Cross-store cart conflict
- **WHEN** a consumer with items from Store A attempts to add a product from Store B
- **THEN** the system SHALL display a dialog: "Keranjangmu berisi produk dari toko lain. Kosongkan keranjang dan tambahkan produk ini?" with Confirm/Cancel options

#### Scenario: Adding out-of-stock product blocked
- **WHEN** a consumer attempts to add a product with `stock = 0` or `is_active = false`
- **THEN** the button SHALL be disabled and show the label "Stok Habis"

### Requirement: Checkout and Order Placement (Spot Market)
The system SHALL provide a checkout page displaying an order summary (items, quantities, unit prices), the delivery distance in km, estimated delivery fee (calculated as `distance_km × Rp 2.000/km`, minimum Rp 5.000), subtotal, and total. The consumer SHALL select a payment method (Virtual Account/QRIS or COD) before confirming the order.

#### Scenario: Successful order placement with VA/QRIS
- **WHEN** a consumer selects Virtual Account/QRIS and clicks "Konfirmasi Pesanan"
- **THEN** the system SHALL create an `orders` row with `source = 'catalog'`, `payment_method = 'va'`, `payment_status = 'unpaid'`, `status = 'pending'`, and `delivery_barcode` = a UUID v4; display a simulated payment instruction page; and notify the supplier of a new pending order

#### Scenario: Successful order placement with COD
- **WHEN** a consumer selects COD and clicks "Konfirmasi Pesanan"
- **THEN** the system SHALL create an `orders` row with `source = 'catalog'`, `payment_method = 'cod'`, `payment_status = 'unpaid'`, `status = 'processing'`; display an order confirmation page; and notify the supplier of a new order ready to process

#### Scenario: Simulated VA payment confirmation
- **WHEN** a consumer clicks "Saya Sudah Bayar" on the simulated payment instruction page (MVP demo flow)
- **THEN** the system SHALL update `orders.payment_status = 'paid'` and `orders.status = 'processing'`, and notify the supplier to prepare the order

#### Scenario: Stock decremented on order placement
- **WHEN** an order is placed successfully for quantity Q of product P
- **THEN** the system SHALL atomically decrement `products.stock` by Q; if the result is ≤ 0, `products.is_active` SHALL be set to `false`

### Requirement: Order Status Tracking (Consumer)
The system SHALL allow a consumer to view their order history with status badges (Pending, Processing, Dikirim, Selesai) and order detail pages showing items, delivery address, payment method, total, and Delivery Barcode scan status.

#### Scenario: Consumer views order history
- **WHEN** a consumer navigates to "Riwayat Pesanan" with tab "Beli Langsung"
- **THEN** the system SHALL display all orders with `source = 'catalog'` belonging to that consumer, ordered by `created_at` descending, with status badges color-coded (Pending: gray, Processing: blue, Dikirim: amber, Selesai: green)

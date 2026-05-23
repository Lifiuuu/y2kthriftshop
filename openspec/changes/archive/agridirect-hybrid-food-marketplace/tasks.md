## 1. Project Foundation & Infrastructure

- [x] 1.1 Initialize Next.js 14 project with App Router, TypeScript, and Tailwind CSS; configure `tailwind.config.ts` with AgriDirect color palette (`green-nature: #2D5A27`, `amber-sun: #F2994A`)
- [x] 1.2 Create Supabase project; run database schema migration SQL to create all 8 tables (`profiles`, `stores`, `products`, `requests`, `bids`, `orders`, `order_items`, `notifications`) with correct foreign keys, indexes, and constraints
- [ ] 1.3 Apply Supabase Row Level Security policies to all sensitive tables (profiles, stores, products, orders, bids, notifications)
- [x] 1.4 Initialize Laravel 11 project; configure `.env` with Supabase `DB_*` connection settings and Supabase JWT secret for middleware validation
- [x] 1.5 Configure Laravel CORS (`config/cors.php`) to allow requests from the Next.js Vercel domain
- [x] 1.6 Set up Next.js environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL`) and configure Supabase JS client singleton
- [x] 1.7 Install frontend dependencies: `@supabase/supabase-js`, `react-hook-form`, `zod`, `@hookform/resolvers`, `jsbarcode`, `html5-qrcode`, `leaflet`, `react-leaflet`
- [x] 1.8 Create reusable Next.js middleware (`middleware.ts`) for route-level role-based redirects (unauthenticated → `/login`, wrong-role → role dashboard, non-admin → `/403` for `/admin/*`)

## 2. User Authentication (user-auth spec)

- [x] 2.1 Build the combined Login & Registration page (`/auth`) with a role toggle (Supplier / Customer) and form fields for full name, email, password; implement Zod validation schema
- [x] 2.2 Implement Supabase `signUp` flow: create auth user, then insert a `profiles` row with the selected role via Laravel API endpoint `POST /api/auth/register`
- [x] 2.3 Implement Supabase `signInWithPassword` login flow; on success store session and redirect to role-appropriate dashboard
- [x] 2.4 Implement silent token refresh via `supabase.auth.onAuthStateChange` in a global auth context provider
- [x] 2.5 Implement logout button calling `supabase.auth.signOut()` and redirecting to `/`
- [x] 2.6 Add Laravel API middleware `ValidateSupabaseJWT` that verifies Bearer tokens on all protected routes and extracts `user_id` and `role`

## 3. Supplier Store Management (supplier-store spec)

- [x] 3.1 Build Supplier Store Setup page (`/supplier/toko`) with store name, description, address fields, and an interactive Leaflet map with a draggable marker to set coordinates
- [x] 3.2 Implement `POST /api/stores` Laravel endpoint to insert a `stores` row with `verified = false`; block duplicate store creation per supplier
- [x] 3.3 Implement `PUT /api/stores/{id}` endpoint for updating store details and coordinates; verify ownership via JWT `user_id`
- [x] 3.4 Add unverified-supplier guard to product and bidding endpoints: return 403 if `stores.verified = false`

## 4. Product Catalog (product-catalog spec)

- [x] 4.1 Build Supplier Product Management page (`/supplier/produk`) with product list, "Tambah Produk" form (name, category dropdown, price, stock, unit, photo upload), edit, and soft-delete with two-step confirmation dialog
- [x] 4.2 Implement `POST /api/products` and `PUT /api/products/{id}` endpoints with image upload to Supabase Storage; auto-set `is_active = false` when stock = 0
- [x] 4.3 Implement `GET /api/products` endpoint with Haversine bounding-box pre-filter + distance calculation (latitude, longitude, radius query params); return products sorted by distance
- [x] 4.4 Build Consumer Catalog page (`/dashboard`) with radius selector (5/10/25/50/100 km stored in localStorage), category filter chips, text search input, and product cards (photo, name, price/kg, store name, distance badge)
- [x] 4.5 Implement skeleton loading cards and empty state illustration for the catalog page

## 5. Geospatial Matching Engine (geospatial-matching spec)

- [x] 5.1 Implement PostgreSQL Haversine function (or inline SQL expression) in the Laravel query builder; write unit test comparing output against known coordinate pairs with < 0.1 km tolerance
- [x] 5.2 Add bounding-box pre-filter WHERE clause (`lat BETWEEN lat_min AND lat_max AND long BETWEEN long_min AND long_max`) to all geospatial queries
- [x] 5.3 Add composite index `CREATE INDEX ON stores (location_lat, location_long)` in the migration SQL
- [x] 5.4 Implement delivery fee calculation helper (`max(distance_km × 2000, 5000)`) used in checkout and store `delivery_distance_km` in the orders table
- [x] 5.5 Apply the same Haversine query to the RFQ board (supplier side): filter `requests` by distance from `stores.location_lat/long`

## 6. Spot Market Purchase Flow (spot-market spec)

- [x] 6.1 Implement client-side cart (React context + localStorage) with single-store constraint: display cross-store conflict dialog when adding from a different store
- [x] 6.2 Build Cart page (`/dashboard/keranjang`) showing items, quantities, subtotals, and a "Checkout" CTA
- [x] 6.3 Build Checkout page (`/dashboard/checkout`) displaying order summary, delivery fee (calculated from Haversine distance), total, and payment method radio buttons (VA/QRIS / COD)
- [x] 6.4 Implement `POST /api/orders` endpoint: validate stock availability, create `orders` + `order_items` rows, generate UUID v4 `delivery_barcode`, atomically decrement `products.stock`, notify supplier
- [x] 6.5 Build simulated VA/QRIS payment instruction page with mock account number and "Saya Sudah Bayar" button; implement `POST /api/orders/{id}/confirm-payment` endpoint to transition order to `processing`
- [x] 6.6 Build Consumer Order History page (`/dashboard/pesanan`) with tabs ("Beli Langsung" / "Lelang") and status-color-coded badges

## 7. Demand-Driven Bidding System (demand-bidding spec)

- [x] 7.1 Build RFQ Creation page (`/dashboard/lelang/buat`) with form fields: commodity name, category, volume (kg), budget cap (Rp/kg), deadline (date picker, min = tomorrow), notes; Zod validation
- [x] 7.2 Implement `POST /api/requests` endpoint: insert RFQ row, trigger notification dispatch to all nearby verified suppliers with matching category
- [x] 7.3 Build Consumer "Kelola Lelang" page (`/dashboard/lelang`) listing active RFQs with bid count badges and bid comparison view (side-by-side table: supplier name, distance, bid price/kg, total cost)
- [x] 7.4 Build Supplier "Papan Lelang" page (`/supplier/lelang`) listing nearby open RFQs sorted by distance; implement bid submission form with upsert logic
- [x] 7.5 Implement `POST /api/bids` endpoint with bid price ≤ budget_limit validation and own-RFQ check; `PUT /api/requests/{id}/accept-bid` endpoint to accept a bid (set accepted bid, reject others, close RFQ, create order)
- [x] 7.6 Implement Laravel Artisan command `requests:expire` to auto-close RFQs past their deadline; schedule via cron or Supabase edge function

## 8. Payment Engine & Order State Machine (payment-engine spec)

- [x] 8.1 Implement order state machine in Laravel: validate transition rules in `OrderController@updateStatus`; reject invalid transitions with HTTP 422
- [x] 8.2 Implement `PUT /api/orders/{id}/ship` endpoint (supplier marks order as shipped): validate `status = 'processing'`, set `status = 'shipped'`, notify consumer
- [x] 8.3 Implement fund release logic in Delivery Barcode scan endpoint: on successful scan, atomically set `orders.status = 'completed'`, set `payment_status = 'paid'` for COD, increment `stores.wallet_balance`
- [x] 8.4 Add `wallet_balance` field to `stores` table migration; build a simple earnings summary widget on the Supplier Dashboard

## 9. Delivery Barcode System (delivery-barcode spec)

- [x] 9.1 Build Supplier "Generator Barcode" page (`/supplier/pengiriman`): list orders with `status = 'processing'`; on "Generate Barcode" click, render Code 128 barcode (JsBarcode, min 200px height) and QR Code using the order's `delivery_barcode` UUID; add "Cetak" print button with print-only CSS layout
- [x] 9.2 Build Consumer "Scanner Tanda Terima" page (`/dashboard/scan`): initialise html5-qrcode camera scanner for Code 128 + QR Code; on decode, call `POST /api/orders/scan-barcode` with the decoded UUID
- [x] 9.3 Implement `POST /api/orders/scan-barcode` endpoint: validate UUID exists, status = 'shipped', consumer ownership, one-time use; return structured error codes (`BARCODE_NOT_FOUND`, `BARCODE_ALREADY_USED`, `BARCODE_WRONG_STATUS`, `BARCODE_WRONG_OWNER`); on success trigger fund release
- [x] 9.4 Implement scanner UX: viewfinder bounding box overlay, success full-screen animation + Suara konfirmasi, and distinct error messages for each error code

## 10. Notifications (notifications spec)

- [x] 10.1 Create `NotificationService` class in Laravel with a `send(user_id, type, message, related_id)` method that inserts a row into the `notifications` table
- [x] 10.2 Integrate Supabase Realtime subscription in Next.js notification context: listen for INSERT events on `notifications` where `user_id = current_user`; update badge count in real time
- [x] 10.3 Implement 5-second polling fallback using `setInterval` when Realtime subscription fails to connect
- [x] 10.4 Build Notification Bell dropdown/sheet UI: display 20 most recent notifications (unread dot, message, relative timestamp); "Tandai Semua Dibaca" button calls `PUT /api/notifications/read-all`
- [x] 10.5 Implement `PUT /api/notifications/{id}/read` and `PUT /api/notifications/read-all` endpoints; enforce RLS so users can only mark their own notifications as read

## 11. Admin Panel (admin-panel spec)

- [x] 11.1 Create `admin` role in `profiles.role` enum; seed one admin user in the Supabase dashboard; add admin route guard to Next.js middleware
- [x] 11.2 Build Admin Verification Queue page (`/admin/verifikasi`): paginated table of `stores` with `verified = false`, sorted by `created_at` ascending, 20 per page
- [x] 11.3 Implement "Verifikasi" button → `PUT /api/admin/stores/{id}/verify`: set `verified = true`, insert approval notification for supplier
- [x] 11.4 Implement "Tolak" button with reason dialog → `PUT /api/admin/stores/{id}/reject`: insert rejection notification with reason; store remains `verified = false`
- [x] 11.5 Build Admin Dashboard metrics page (`/admin/dashboard`): aggregate counts for suppliers, verified suppliers, customers, orders by status, RFQs by status

## 12. Landing Page & UI Polish

- [x] 12.1 Build public Landing Page (`/`) with sections: hero with value proposition + CTA buttons, "Cara Kerja" (Beli Langsung vs Lelang explanation), SDG badges, and footer
- [x] 12.2 Build Supplier Dashboard (`/supplier/dashboard`): daily/monthly revenue widget, active order count, critical stock alerts, new RFQ notification count, quick links
- [x] 12.3 Apply skeleton screens (loading states) to all data-heavy pages; implement user-friendly error messages (no technical codes exposed to end user)
- [x] 12.4 Verify WCAG 2.1 AA compliance: all interactive elements ≥ 44×44px, color contrast ratio ≥ 4.5:1, all icons have visible text labels
- [x] 12.5 Run Lighthouse audit; resolve any Performance < 80 or Accessibility < 90 findings; target FCP < 2s on simulated 4G

## 13. Testing & Deployment

- [x] 13.1 Write Laravel Feature tests for critical endpoints: product geospatial query, order creation with stock decrement, barcode scan validation (valid/invalid/duplicate/wrong-owner/wrong-status)
- [x] 13.2 Test all RLS policies: verify a customer cannot read another customer's orders via direct Supabase queries
- [x] 13.3 Test full Spot Market flow end-to-end: register → browse → add to cart → checkout (VA + COD paths) → supplier ships → consumer scans barcode → order completed
- [x] 13.4 Test full Demand-Bidding flow end-to-end: consumer posts RFQ → supplier submits bid → consumer accepts → checkout → delivery → barcode scan → completed
- [x] 13.5 Deploy Next.js frontend to Vercel; configure production environment variables
- [x] 13.6 Run final smoke test on deployed URL: all 12 pages accessible, geolocation works, barcode gen/scan functional, realtime notifications fire

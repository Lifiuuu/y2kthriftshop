## Why

Indonesia's food supply chain suffers from excessive intermediary layers (tengkulak/pengepul) that suppress farm-gate prices by 30–40% while inflating consumer prices by up to 60%. A dedicated hybrid marketplace is needed now to digitally connect primary producers (farmers, fishers, ranchers) directly with households and SMEs, eliminating margin leakage and reducing food waste caused by slow, multi-hop distribution.

## What Changes

- **New platform** built from scratch as a full-stack web application (Next.js 14 frontend + Laravel 11 API backend + Supabase PostgreSQL)
- **Spot Market (Beli Langsung)**: Instant ready-stock purchase flow — browse by proximity, add to cart, checkout, pay, receive
- **Demand-Driven Bidding (Lelang Pengadaan)**: Reverse-auction procurement — consumers post RFQs with quantity, budget cap, and deadline; nearby suppliers compete with bids; consumer picks best offer
- **Geospatial Matching Engine**: Haversine-based distance calculation and radius filtering so product listings and RFQs are always sorted by proximity
- **Dual Payment System**: Virtual Account / QRIS (pre-delivery) + Cash on Delivery (COD), both concluded with a universal Delivery Barcode scan-to-confirm flow
- **Supply Chain Traceability**: UUID-based Delivery Barcode (Code 128 / QR) generated per order, carried by the courier, scanned by the consumer as the official delivery receipt — works identically for all payment methods and atomically releases funds to the supplier
- **Supplier verification & shop management**: Supplier registration, admin verification gate, interactive map to pin store coordinates, product CRUD with photo upload
- **Role-based access control**: Two user roles — `supplier` and `customer` — enforced via JWT + Supabase Row Level Security
- **Real-time notifications**: RFQ broadcasts to relevant suppliers, bid-accepted/rejected alerts, order status updates

## Capabilities

### New Capabilities

- `user-auth`: Registration, login, JWT session management, and role selection (supplier / customer)
- `supplier-store`: Supplier shop profile creation, map-based coordinate setting, and admin verification workflow
- `product-catalog`: Supplier product CRUD (name, category, price/kg, stock, photo) with geospatial filtering for consumer browsing
- `spot-market`: Consumer instant-purchase flow — geo-filtered product listing, cart, checkout, and order placement
- `demand-bidding`: Consumer RFQ posting (Lelang Pengadaan) and supplier bid submission with reverse-auction comparison and acceptance
- `payment-engine`: Dual payment method support (Virtual Account/QRIS pre-payment + COD) with unified order status state machine
- `delivery-barcode`: Per-order Delivery Barcode generation (supplier/courier side) and consumer scan-to-confirm receipt flow with one-time validation and automatic fund release
- `geospatial-matching`: Haversine distance calculation, radius filtering, and distance-based result sorting applied to both catalog and RFQ boards
- `notifications`: Real-time in-app notification system for RFQ events, bid status changes, and order lifecycle updates
- `admin-panel`: Admin interface for reviewing and approving/rejecting supplier verification requests

### Modified Capabilities

_(No existing capabilities — this is a greenfield build)_

## Impact

- **New codebase**: All source files are new; no existing code is modified
- **Frontend**: Next.js 14 (App Router) + React + Tailwind CSS + TypeScript — 12 core pages covering auth, consumer flows (spot market, bidding, scanner), and supplier flows (dashboard, product management, bidding area, delivery barcode generator)
- **Backend API**: Laravel 11 RESTful API handling business logic, JWT middleware, Haversine queries, barcode UUID generation, and payment state transitions
- **Database**: Supabase PostgreSQL with 8 tables (`profiles`, `stores`, `products`, `requests`, `bids`, `orders`, `order_items`, `notifications`) and Row Level Security policies on all sensitive tables
- **Libraries**: `JsBarcode` (barcode generation), `html5-qrcode` / `ZXing` (barcode scanning), `react-hook-form` + `Zod` (validation), Leaflet or similar (interactive map for store coordinate pinning)
- **Hosting**: Vercel (frontend) + Supabase Cloud (database/auth) — no paid third-party API dependencies in MVP
- **Security**: JWT Bearer token validation on all protected endpoints, RLS per-row isolation, HTTPS/TLS 1.3, one-time Delivery Barcode validation with ownership and status checks

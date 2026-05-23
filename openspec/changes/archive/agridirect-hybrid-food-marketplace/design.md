## Context

AgriDirect is a greenfield platform addressing Indonesia's fragmented food supply chain. Primary producers (farmers, fishers, ranchers) sell via intermediaries (tengkulak) who capture 40–60% of the final consumer price. The platform eliminates these intermediaries through two complementary digital channels: an instant spot market (Beli Langsung) and a reverse-auction procurement system (Demand-Driven Bidding / Lelang Pengadaan). A unified delivery confirmation mechanism (Delivery Barcode scan-to-confirm) ties both channels together. All features must be accessible to users with limited digital literacy and intermittent connectivity in rural/coastal areas.

## Goals / Non-Goals

**Goals:**
- Full-stack web app deployable to Vercel + Supabase with zero paid third-party API dependencies in MVP
- Two distinct purchase flows (Spot Market + Demand-Driven Bidding) under one account, one UI
- Geospatial proximity matching for both product listings and RFQ boards using Haversine formula
- Universal Delivery Barcode confirmation that works identically for VA/QRIS and COD orders
- Role-based access (supplier / customer) enforced at every layer (JWT, RLS, API middleware)
- Mobile-first, WCAG 2.1 AA accessible UI targeting First Contentful Paint < 2s on 4G

**Non-Goals:**
- Native mobile apps (Android / iOS) — web only for MVP
- Paid payment gateway integration (Midtrans/Xendit) — simulated VA/QRIS flow in MVP
- AI/ML demand forecasting — deferred to post-MVP roadmap
- Crowd-shipping logistics — deferred to post-MVP
- Multi-language support beyond Bahasa Indonesia

## Decisions

### D1: Next.js 14 App Router + Laravel 11 API (Decoupled Frontend/Backend)
**Choice**: Separate Next.js frontend (Vercel) from Laravel REST API (could be hosted separately or on the same server via php artisan serve for demo), with Supabase as the database and auth provider.

**Rationale**: Next.js 14 App Router gives SSR/SSG for SEO-sensitive public pages (landing, product listings) while React client components handle interactive flows (scanner, bidding). Laravel provides a mature, secure API layer with built-in form validation, Eloquent ORM, and easy JWT middleware. Supabase provides PostgreSQL + Row Level Security + Realtime without managing a separate auth server.

**Alternative considered**: Full-stack Next.js (API routes only) — rejected because Laravel's validation, ORM, and RBAC ecosystem are more battle-hardened for transactional business logic.

### D2: Haversine Calculation in PostgreSQL (not application layer)
**Choice**: Geospatial distance calculation is performed via a raw SQL query using the Haversine formula (`earth_distance` extension or inline SQL function) at the database layer, not in PHP/JS.

**Rationale**: Pushing the calculation to the database avoids fetching all rows to the application layer. A single indexed query with a bounding-box pre-filter (lat/lng ±delta) followed by precise Haversine reduces result sets efficiently. Avoids PostGIS dependency (complex to set up on Supabase free tier).

**Alternative considered**: PostGIS ST_DWithin — rejected for MVP due to Supabase extension installation complexity; can be migrated later.

### D3: UUID-based Delivery Barcode (Code 128 + QR dual format)
**Choice**: Each order is assigned a UUID v4 at creation time stored in `orders.delivery_barcode`. JsBarcode renders it as Code 128 on the supplier/courier screen. The consumer scans it with html5-qrcode or ZXing. Backend validates: UUID exists, status = 'shipped', requesting user is the order owner, barcode not previously scanned.

**Rationale**: UUID v4 is non-guessable (122 bits entropy), making barcode forgery computationally infeasible. Code 128 is dense and scannable under poor lighting. One-time use + ownership check prevents replay and cross-order attacks.

**Alternative considered**: Simple numeric order ID encoded as barcode — rejected (guessable, enables fraud).

### D4: Supabase Realtime for Notifications (not WebSocket server)
**Choice**: Use Supabase Realtime channel subscriptions (Postgres changes) for in-app notifications. The `notifications` table INSERT triggers a broadcast to the subscribing client.

**Rationale**: Zero additional infrastructure. Supabase Realtime is already in the stack. For MVP scale, polling with a 5s interval is a fallback if Realtime quota is exceeded on the free tier.

**Alternative considered**: Laravel Echo + Pusher — rejected (paid service, adds external dependency).

### D5: Tailwind CSS for Styling
**Choice**: Tailwind CSS utility-first framework for all frontend styling.

**Rationale**: Rapid UI development, consistent design tokens, mobile-first responsive utilities out of the box, no unused CSS in production (tree-shaken by PurgeCSS). Color palette (`#2D5A27` green, `#F2994A` amber) mapped to Tailwind custom config.

### D6: Leaflet.js for Interactive Store Map
**Choice**: Leaflet.js (OpenStreetMap tiles) for the drag-and-drop map marker used in supplier store coordinate setting.

**Rationale**: Free, no API key required, lightweight (~42 KB), works offline after initial tile cache. Google Maps was rejected due to API key cost.

## Risks / Trade-offs

| Risk | Mitigation |
|------|-----------|
| Supabase free tier Realtime connection limits | Implement 5s polling fallback; cache notification count in localStorage |
| Barcode scan failure in low-light (Code 128 on phone screen) | Increase barcode element size; add brightness overlay; support QR Code as fallback |
| Haversine without spatial index is slow at scale | Add composite index on `(location_lat, location_long)` in `stores`; add bounding-box WHERE clause as pre-filter |
| Laravel API CORS misconfiguration blocks Next.js frontend | Configure `config/cors.php` with explicit allowed origins; test from day one |
| Supabase RLS policy complexity causing 403 on valid operations | Unit-test each RLS policy with role-impersonated queries in Supabase dashboard |
| Mobile camera scan latency on low-end Android | Use ZXing WASM which is faster than html5-qrcode for Code 128; set `fps: 10` to reduce CPU load |
| JWT expiry mid-session disrupting barcode scan | Implement silent refresh (Supabase `onAuthStateChange`) and retry interceptor in Next.js API client |

## Migration Plan

This is a greenfield project — no migration from an existing system is needed.

**Deployment sequence:**
1. Create Supabase project → run schema migration SQL → apply RLS policies
2. Configure environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_API_URL`)
3. Deploy Laravel API (php artisan serve / shared hosting / Railway)
4. Deploy Next.js frontend to Vercel with env vars set
5. Smoke-test all 12 pages; verify geolocation, barcode gen/scan, and payment state machine end-to-end

**Rollback**: Since this is new infrastructure, rollback = take Vercel deployment to previous commit and restore Supabase from snapshot.

## Open Questions

- **Q1**: Should the admin panel be a separate Next.js route group (`/admin`) protected by a third role, or a standalone internal tool? → Recommended: `/admin` route group with `admin` role check, for MVP simplicity.
- **Q2**: For the VA/QRIS payment simulation in MVP, should the UI show a mock payment confirmation button, or auto-confirm after a timer? → Recommended: Mock "Konfirmasi Pembayaran" button that immediately transitions order to `processing`, clearly labelled as demo behavior.
- **Q3**: Should suppliers be able to bid on their own RFQs? → No — server-side check: `store.owner_id ≠ request.customer_id`.

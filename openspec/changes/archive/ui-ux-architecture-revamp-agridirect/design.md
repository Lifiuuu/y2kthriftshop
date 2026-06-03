## Context

AgriDirect is a Next.js 14 (App Router) frontend backed by a Laravel 11 REST API. The app uses Tailwind CSS v4 (`@import "tailwindcss"`), a custom CSS design-token system in `globals.css`, and Supabase for auth. The three portals share authentication via `AuthContext` and have their own layouts in `app/dashboard/`, `app/supplier/`, and `app/admin/`.

Current pain-points:
- Customer sidebar takes up horizontal space better used for product discovery.
- Supplier dashboard has no revenue/sales chart and the "Status Keamanan" card is considered redundant.
- Product units are a `string` column with a hardcoded dropdown; categories are an `enum` on the DB — both prevent admin-governed master data.
- Admin portal only has store verification; no user management, B2B, master data, or ledger.
- No dynamic product detail or store profile pages — customers cannot deep-link to a product or browse a supplier's full catalog.

**Constraints (non-negotiable):**
- No `__dirname`, `fs`, or `path` in any code executed at Vercel Edge Runtime.
- No automatic `php artisan migrate` execution — migrations are authored only.
- Tailwind class names must use only the tokens and patterns already in `globals.css`.
- No duplicate UI primitives — reuse `.btn`, `.input`, `.card`, `.modal`, `.tab`, `.toast`, `.badge` from the existing CSS system.

## Goals / Non-Goals

**Goals:**
- Replace customer sidebar with a clean Top Navbar, move secondary navigation to Profile/Mobile menus, add Quick Access Cards to the home page, and add a globally anchored Floating Chat widget.
- Add `/dashboard/product/[id]` and `/dashboard/store/[id]` dynamic routes.
- Lock product categories to 6 canonical values served from `categories` DB table.
- Add supplier dashboard revenue card + 12-month sales chart via Recharts.
- Replace supplier order vertical list with horizontal tab-filtered compact table.
- Refactor supplier store settings into a clean Edit Form with description field.
- Enforce unit selection via dropdown from `units` DB table.
- Upgrade admin store verification to data grid + slide-over panel.
- Add admin user management, B2B registration, master data CRUD, and transaction ledger pages.
- Author three Laravel migrations (categories, units, add_description_to_products) — no execution.

**Non-Goals:**
- Real-time WebSocket chat (existing poll-based chat logic is untouched).
- Mobile app or PWA changes.
- Authentication system changes (Supabase auth is out of scope).
- Any changes to the auction/bidding (`lelang`) features.
- Internationalisation beyond existing Bahasa Indonesia strings.
- Automated database seeding.

## Decisions

### D1 – Customer layout: Top Navbar & Quick Access replace Sidebar
**Decision:** Rewrite `dashboard/layout.tsx` to render a sticky full-width `<header>` (Logo left, SearchBar centre, Action Cluster right) instead of the current sidebar + header combo. Secondary navigation ("Pesanan", "Lelang") moves into the Profile Dropdown and Mobile Drawer. Complement this with prominent Quick Access Cards on the `/dashboard` home page for primary feature entry points.

**Rationale:** Product-discovery experiences (e-commerce) benefit from maximum vertical content area. A sidebar consumes 256px of horizontal space. Keeping the Navbar uncluttered reduces cognitive load, while Quick Access Cards on the home page ensure high visibility for core features. The existing CSS `.navbar` and `.navbar-inner` classes are already defined in `globals.css` and should be reused.

**Alternative considered:** Keep the sidebar but make it collapsible by default, or put text links directly in the Navbar — rejected because it still penalises mobile users, clutters the UI, and adds complexity.

### D2 – Floating Chat: React Context + Layout-level render
**Decision:** Create a `ChatContext` (or reuse the existing state pattern) that exposes `isChatOpen` / `setIsChatOpen`. The `<FloatingChat>` component is rendered once at the bottom of `DashboardLayout`, outside the `<main>` tag, so it is immune to page-level navigation state resets.

**Rationale:** App Router layouts persist across page navigations within the same segment. Placing the widget inside the layout guarantees it survives route changes without remounting.

**Alternative considered:** Render at the root `app/layout.tsx` — rejected because the chat widget is customer-portal-specific and would appear on auth/admin pages.

### D3 – Dynamic Product & Store Routes
**Decision:** Create `app/dashboard/product/[id]/page.tsx` and `app/dashboard/store/[id]/page.tsx` as client components using `useParams()`. Data is fetched via the existing Laravel API pattern (`/api/products/{id}` and `/api/stores/{id}`). Store name labels on product cards become `<Link href={/dashboard/store/${storeId}}>`.

**Rationale:** Follows the existing pattern used in `supplier/pesanan/[id]`. Keeps routing simple and URL-shareable.

### D4 – Categories & Units: DB-driven, API-served
**Decision:** Create two new Laravel controllers `CategoryController` and `UnitController` with public `index` endpoints (`GET /api/categories`, `GET /api/units`). Migrate existing hardcoded `enum('category', [...])` to a `string` FK referencing `categories.slug`. Frontend fetches these lists on mount in the product form hook.

**Rationale:** Admin-governed master data cannot be hardcoded in frontend. The migration converts the enum to a string to allow flexible future additions without re-running DDL.

**Migration note:** The `products.category` column will be changed from `enum` to `string` in a new migration that also adds `categories` and `units` tables. No data migration is needed — existing string values map 1:1 to new category slugs.

### D5 – Supplier Sales Chart: Recharts
**Decision:** Add `recharts` as a dependency. Create a `SalesChart` component using `<ResponsiveContainer>` + `<ComposedChart>` (bars for volume, line for revenue) inside the supplier dashboard. Data is fetched from a new Laravel endpoint `GET /api/supplier/sales-summary?months=12`.

**Rationale:** Recharts is React-native, tree-shakeable, and composable. Chart.js requires a canvas ref and is less ergonomic in Next.js SSR. The existing dashboard style system can wrap the chart in a `card` div.

**Alternative considered:** Chart.js — rejected due to more complex React integration and larger bundle footprint.

### D6 – Admin Store Verification: Data Grid + Slide-over
**Decision:** Replace individual `storeCard` divs with an HTML `<table>` styled with existing Tailwind utilities. Row click sets `selectedStore` in local state, rendering a fixed-positioned slide-over panel from the right edge. Approve/Reject actions remain identical to current (`handleVerify`, `handleReject`).

**Rationale:** Tabular layout is scannable for admin workflows where you may have many pending stores. Slide-over avoids a full-page navigation and lets admins see the list while reviewing details.

### D7 – Admin User Management
**Decision:** Add `GET /api/admin/users`, `POST /api/admin/users/{id}/ban`, `POST /api/admin/users/{id}/reset-password` endpoints to `AdminController`. Frontend page is a searchable table with action menus per row.

**Rationale:** Centralised user governance is a standard admin requirement. Banning sets `banned_at` timestamp on `profiles` (new nullable column — added in a migration).

### D8 – Database Migration Strategy
**Decision:** Author exactly three migration files:
1. `create_categories_table` — id (uuid), name (string), slug (string unique), created_at/updated_at.
2. `create_units_table` — id (uuid), name (string), symbol (string), created_at/updated_at.
3. `add_description_and_update_category_unit_to_products` — adds `description` (text nullable), changes `category` from enum to string, adds `category_id` (uuid nullable FK → categories), adds `unit_id` (uuid nullable FK → units).

No commands are auto-run. The user executes `php artisan migrate` manually.

## Risks / Trade-offs

- **[Risk] Category enum → string migration may fail on PostgreSQL** if existing rows have values not matching the new string constraint. → *Mitigation:* The migration renames the column rather than altering in-place; a `DB::statement` re-creates it as `string` after copying values. Documented in migration comments.
- **[Risk] Recharts bundle size increase** (~150 KB gzipped). → *Mitigation:* Import only the specific chart components used (`BarChart`, `LineChart`, `ResponsiveContainer`, `Tooltip`, `XAxis`, `YAxis`) to enable tree-shaking.
- **[Risk] Floating Chat widget state loss on layout re-mount** (e.g. full page refresh). → *Mitigation:* Chat open/close state is not persisted — acceptable for a toggle widget. Conversation history is server-side.
- **[Risk] New admin pages may require additional role-guard middleware.** → *Mitigation:* All new `/api/admin/*` routes reuse the existing `auth:sanctum` + role-check pattern in `AdminController`.
- **[Risk] Slide-over panel accessibility (focus trap, ESC to close).** → *Mitigation:* Implement `useEffect` focus trap and `keydown` ESC handler consistent with the existing modal pattern in `globals.css`.
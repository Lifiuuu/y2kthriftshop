## Why

AgriDirect's three portals (Customer, Supplier, Admin) have accumulated UX debt: the customer portal uses a sidebar layout that is suboptimal for a product-discovery experience (requiring a cleaner top navbar and prominent quick access cards for key features like Orders and Auctions), the supplier dashboard lacks revenue/sales analytics and enforces free-text units instead of a controlled dropdown, order management is a flat vertical list that makes status-filtering difficult, and the admin portal only covers store verification with no user management, B2B registration, master-data CRUD, or transaction ledger. Additionally, product categories and units are hardcoded in the frontend, making them impossible to govern centrally, and the database schema lacks a `description` column on `products` and no normalised `categories`/`units` tables.

## What Changes

- **Customer Portal – Layout:** Replace the collapsible Sidebar with a solid, clean Top Navbar (Logo | Search Bar | Action Cluster: Chat, Notification, Cart, Profile Dropdown). Move "Pesanan Saya" and "Lelang Saya" navigation into the Profile Dropdown (as secondary links) and Mobile Drawer to keep the navbar uncluttered. Remove sidebar and its toggle logic from `dashboard/layout.tsx`.
- **Customer Portal – Home page:** Restructure `dashboard/page.tsx` to display in order: (1) a Promo Banner, (2) a new **Quick Access Cards** section (prominent UI buttons for "Pesanan Saya" and "Papan Lelang"), (3) a horizontal Category rail (6 canonical categories), and (4) a Product Recommendation Grid.
- **Customer Portal – Floating Chat Widget:** Introduce a globally rendered `<FloatingChat>` component anchored to the bottom-right corner (toggle open/close) injected via the dashboard layout.
- **Customer Portal – Product Detail & Store Profile:** Add dynamic routes `/dashboard/product/[id]` and `/dashboard/store/[id]`. Product page shows hero image, full description, price, Add-to-Cart, and Chat Seller. Store profile page shows store info and their product etalase. Store name on product cards becomes a clickable link.
- **Customer Portal – Category consolidation:** Lock categories to 6 canonical values: `Sayur & Bumbu Dapur`, `Buah-buahan`, `Daging & Unggas`, `Ikan & Hasil Laut`, `Sembako & Biji-bijian`, `Olahan Pangan` — driven from the new `categories` table.
- **Supplier Portal – Navbar:** Move Notification and Profile icons to the right side of the Top Navbar (currently Notification only appears on mobile header). Keep the sidebar for navigation.
- **Supplier Portal – Dashboard Metrics:** Remove the "Status Keamanan" card; add a `Pendapatan Bulan Ini` (Revenue) metric card alongside existing Pesanan Aktif and Total Produk cards. Add a sales chart (12-month bar/line) fetching from Laravel.
- **Supplier Portal – Store Settings:** Refactor `supplier/toko` into a clean Edit Form with avatar/photo upload, store name, store description (branding), and address.
- **Supplier Portal – Product Units:** Enforce dropdown for unit selection with fixed options: `Kilogram (kg)`, `Gram (g)`, `Liter (L)`, `Kuintal`, `Ton`, `Ikat`, `Pcs/Kemasan`. Driven from the new `units` table.
- **Supplier Portal – Order Management:** Replace vertical card list with a horizontal Tab navigation (Semua | Belum Bayar | Dikemas | Dikirim | Selesai | Dibatalkan) and a compact data table below.
- **Admin Portal – Store Verification:** Replace large store cards with a compact Data Grid/Table (Store Name, Owner, Registered Date, Status). Row click opens a Slide-over panel showing full registration form + documents + Approve/Reject buttons.
- **Admin Portal – User Management:** New page `/admin/users` to list all users (Customer & Supplier) with actions: view details, reset password, block/ban account.
- **Admin Portal – B2B Registration:** New page `/admin/b2b-registrasi` to manually register corporate accounts (Supplier business / Customer business) bypassing the public registration flow.
- **Admin Portal – Master Data Management:** New pages for CRUD on `categories` and `units` tables. Data served from Laravel API — no frontend hardcoding.
- **Admin Portal – Transaction Ledger:** New dashboard page `/admin/ledger` with daily/weekly/monthly transaction summaries.
- **Database Migrations (no auto-execution):** Create migrations for `categories` table, `units` table, and `add_description_to_products` (also updating the `category` column to reference `categories` and expanding `unit` to reference `units`).

## Capabilities

### New Capabilities
- `customer-top-navbar`: Replaces sidebar with a full-width solid Top Navbar on the customer portal. Includes search, chat, notifications, cart, and a profile dropdown that houses secondary navigation for "Pesanan" and "Lelang".
- `customer-home-page-quick-access`: Prominent UI cards/icons placed directly on the home page (under the banner) to provide immediate access to "Pesanan Saya" and "Papan Lelang" without cluttering the global navbar.
- `customer-floating-chat`: Global floating chat widget anchored bottom-right, toggled open/close, rendered via dashboard layout context without disrupting page state.
- `customer-product-detail`: Dynamic route `/dashboard/product/[id]` showing product hero image, description, price, stock, Add-to-Cart, and Chat Seller actions.
- `customer-store-profile`: Dynamic route `/dashboard/store/[id]` showing store info, branding, and their product etalase grid.
- `supplier-dashboard-analytics`: Revenue metric card and 12-month sales chart (Recharts bar/line) on the supplier dashboard, with data fetched from Laravel backend.
- `supplier-order-tabs`: Horizontal tab navigation on the supplier orders page filtering by status (Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan) with a compact table view below.
- `admin-store-verification-table`: Compact data grid for store verification replacing large cards; slide-over panel on row click with full detail and approve/reject actions.
- `admin-user-management`: New admin page to list, view, reset password, and block/ban user accounts.
- `admin-b2b-registration`: New admin page to manually create corporate supplier/customer accounts.
- `admin-master-data`: CRUD UI for managing `categories` and `units` master data served dynamically from the database.
- `admin-transaction-ledger`: New admin dashboard summarising platform-wide transaction flow by day/week/month.
- `database-schema-extensions`: Laravel migrations for `categories` table, `units` table, and `description` column on `products` table. No auto-execution.

### Modified Capabilities
- `supplier-store-settings`: Store settings page redesigned into a clean Edit Form with photo upload, description field, and address — extends existing `/supplier/toko` page.
- `supplier-product-form`: Product add/edit form updated to use category and unit values fetched from the `categories` and `units` API endpoints instead of hardcoded options.

## Impact

- **Frontend files modified:** `frontend/app/dashboard/layout.tsx`, `frontend/app/dashboard/page.tsx`, `frontend/app/supplier/layout.tsx`, `frontend/app/supplier/dashboard/page.tsx`, `frontend/app/supplier/toko/page.tsx`, `frontend/app/supplier/produk/page.tsx`, `frontend/app/supplier/pesanan/page.tsx`, `frontend/app/admin/layout.tsx`, `frontend/app/admin/verifikasi/page.tsx`.
- **Frontend files created:** `frontend/components/FloatingChat.tsx`, `frontend/components/QuickAccessCards.tsx`, `frontend/app/dashboard/product/[id]/page.tsx`, `frontend/app/dashboard/store/[id]/page.tsx`, `frontend/app/admin/users/page.tsx`, `frontend/app/admin/b2b-registrasi/page.tsx`, `frontend/app/admin/master-data/page.tsx`, `frontend/app/admin/ledger/page.tsx`, plus corresponding `use*.ts` hooks.
- **Backend files modified/created:** `app/Http/Controllers/Api/ProductController.php` (add description to store/update), `app/Http/Controllers/Api/AdminController.php` (user management, B2B, master data, ledger endpoints), new `app/Http/Controllers/Api/CategoryController.php`, new `app/Http/Controllers/Api/UnitController.php`, routes in `routes/api.php`.
- **Database:** Three new migrations. No migration commands auto-run. Schema changes affect `products`, and introduce `categories` and `units` tables.
- **Dependencies:** `recharts` or `chart.js` npm package added for chart rendering.
- **Constraints:** No `__dirname`, `fs`, or `path` in Edge/middleware code. Global floating chat via React Context/Layout to avoid state conflicts.
## 1. Database Migrations (Author Only — No Auto-Execute)

- [x] 1.1 Create migration `create_categories_table` with columns: id (UUID PK), name, slug (unique), timestamps
- [x] 1.2 Create migration `create_units_table` with columns: id (UUID PK), name, symbol, timestamps
- [x] 1.3 Create migration `add_description_and_update_category_unit_to_products` — adds `description` (text nullable), changes `category` from enum to string, adds nullable `category_id` FK → categories, adds nullable `unit_id` FK → units
- [x] 1.4 Create migration to add `banned_at` (nullable timestamp) column to `profiles` table (for user ban feature)

## 2. Backend — Laravel API Endpoints

- [x] 2.1 Create `CategoryController` with public `index` (GET /api/categories) and admin CRUD endpoints (store, update, destroy)
- [x] 2.2 Create `UnitController` with public `index` (GET /api/units) and admin CRUD endpoints (store, update, destroy)
- [x] 2.3 Update `ProductController@store` and `@update` to accept and persist the `description` field
- [x] 2.4 Add `GET /api/stores/{id}` public endpoint (if not exists) and `GET /api/stores/{id}/products` for store etalase
- [x] 2.5 Add `GET /api/supplier/sales-summary?months=12` endpoint returning per-month order count and revenue for authenticated supplier
- [x] 2.6 Add `GET /api/admin/users` endpoint with search/pagination support in `AdminController`
- [x] 2.7 Add `POST /api/admin/users/{id}/ban` and `POST /api/admin/users/{id}/unban` endpoints
- [x] 2.8 Add `POST /api/admin/users/{id}/reset-password` endpoint (trigger Supabase password reset)
- [x] 2.9 Add `POST /api/admin/b2b-register` endpoint to create a user + profile + auto-store via admin credentials
- [x] 2.10 Add `GET /api/admin/ledger?granularity=monthly|weekly|daily` endpoint returning aggregated transaction summaries
- [x] 2.11 Register all new routes in `routes/api.php` with appropriate auth middleware (`auth:sanctum` + role checks)

## 3. Customer Portal — Top Navbar & Layout Refactor

- [x] 3.1 Rewrite `frontend/app/dashboard/layout.tsx` — remove sidebar, add sticky Top Navbar (`<header>`) with Logo (left), SearchBar (centre), Action Cluster (Chat, Notification, Cart badge, Profile Dropdown) (right)
- [x] 3.2 Implement Profile Dropdown component in the Navbar (shows full name, email, secondary links for "Pesanan Saya" and "Lelang Saya", and logout button) using existing dropdown patterns
- [x] 3.3 Implement mobile hamburger drawer replacing the sidebar off-canvas, containing all essential nav links (Eksplor, Pesanan Saya, Papan Lelang, Chat, Profil)
- [x] 3.4 Update `dashboard/page.tsx` to render in order: (1) Promo Banner, (2) Quick Access Cards section (prominent UI buttons for "Pesanan Saya" and "Papan Lelang"), (3) Category Rail (6 pills fetched from `GET /api/categories`), (4) Product Recommendation Grid
- [x] 3.5 Make store name labels on product cards into `<Link href={/dashboard/store/${storeId}}>` clickable links
- [x] 3.6 Make product card titles/images into `<Link href={/dashboard/product/${productId}}>` clickable links

## 4. Customer Portal — Product Detail & Store Profile Pages

- [x] 4.1 Create `frontend/app/dashboard/product/[id]/page.tsx` as a client component using `useParams()`, fetching from `GET /api/products/{id}`
- [x] 4.2 Implement product detail UI: hero image, name, description, price/unit, stock, store name (link), "Tambah ke Keranjang" button, "Chat Penjual" button
- [x] 4.3 Create `frontend/app/dashboard/store/[id]/page.tsx` as a client component fetching store info and etalase products
- [x] 4.4 Implement store profile UI: store photo/avatar, name, description, address, and a product grid etalase
- [x] 4.5 Wire "Chat Penjual" on product detail page to navigate to `/dashboard/chat?storeId={id}`

## 5. Customer Portal — Floating Chat Widget

- [x] 5.1 Create `frontend/components/FloatingChat.tsx` — fixed-position circular FAB (bottom-right), toggles a chat panel open/closed
- [x] 5.2 Add `FloatingChat` to the dashboard layout below `<main>` so it persists across all `/dashboard/**` routes without remounting
- [x] 5.3 Manage widget open/close state in layout-level React state (no Context needed — layout is a single component)

## 6. Supplier Portal — Dashboard & Navbar

- [x] 6.1 Add Notification icon and Profile dropdown to the supplier desktop top-bar (currently only in mobile header in `supplier/layout.tsx`)
- [x] 6.2 In `supplier/dashboard/page.tsx`, remove the "Status Keamanan Toko" card and panel
- [x] 6.3 Add "Pendapatan Bulan Ini" metric card alongside existing "Pesanan Aktif" and "Total Produk" cards; fetch data from `/api/supplier/sales-summary`
- [x] 6.4 Install `recharts` package (`npm install recharts` in `frontend/`)
- [x] 6.5 Create `SalesChart` component using Recharts `<ComposedChart>` (bars + line) and integrate it into the supplier dashboard page
- [x] 6.6 Update `useSupplierDashboard.ts` to also fetch monthly revenue and sales data from the backend

## 7. Supplier Portal — Store Settings Refactor

- [x] 7.1 Refactor `frontend/app/supplier/toko/page.tsx` into a clean Edit Form layout with: store photo upload (avatar), store name, store description (textarea), address field
- [x] 7.2 Update `useSupplierToko.ts` to send `description` field in `PUT /api/stores/{id}` requests
- [x] 7.3 Ensure the photo upload preview works consistently with the existing `onImageChange` pattern

## 8. Supplier Portal — Product Form (DB-driven dropdowns)

- [x] 8.1 Update `useSupplierProduk.ts` to fetch categories from `GET /api/categories` and units from `GET /api/units` on mount
- [x] 8.2 Replace hardcoded `<option>` elements in the product category dropdown with dynamic API-fetched options
- [x] 8.3 Replace hardcoded unit options with dynamic API-fetched unit options (Kilogram, Gram, Liter, Kuintal, Ton, Ikat, Pcs/Kemasan from DB)
- [x] 8.4 Add `description` textarea field to the product add/edit modal form
- [x] 8.5 Update the form schema/resolver to include `description` (optional string) and pass it to the API on submit

## 9. Supplier Portal — Order Management Tabs

- [x] 9.1 Refactor `frontend/app/supplier/pesanan/page.tsx` to render a horizontal tab bar: Semua | Belum Bayar | Dikemas | Dikirim | Selesai | Dibatalkan
- [x] 9.2 Implement tab-based filtering in `useSupplierPesanan.ts` — filter orders client-side or pass status query param to API
- [x] 9.3 Replace large vertical order cards with a compact data table showing: Order ID, Customer, Total, Payment Status, and an action link column
- [x] 9.4 Display optional order count badge on each tab

## 10. Admin Portal — Store Verification Redesign

- [x] 10.1 Refactor `frontend/app/admin/verifikasi/page.tsx` to render an HTML table (columns: Store Name, Owner, Registration Date, Status badge)
- [x] 10.2 Implement row click handler that sets `selectedStore` state to the clicked store object
- [x] 10.3 Create `StoreSlideOver` component — fixed-right panel with full store details (all existing fields) and "Setujui" / "Tolak" buttons
- [x] 10.4 Implement ESC key listener and close button on the slide-over panel
- [x] 10.5 Add slide-over to the admin layout area without affecting the main table scroll

## 11. Admin Portal — User Management

- [x] 11.1 Create `frontend/app/admin/users/page.tsx` with a searchable user table (Name, Email, Role, Date, Status)
- [x] 11.2 Create `useAdminUsers.ts` hook fetching from `GET /api/admin/users` with search query param
- [x] 11.3 Implement per-row action menu with: View Details, Blokir/Aktifkan Akun, Reset Password actions
- [x] 11.4 Add `/admin/users` link to the admin sidebar in `admin/layout.tsx`

## 12. Admin Portal — B2B Registration

- [x] 12.1 Create `frontend/app/admin/b2b-registrasi/page.tsx` with registration form: Full Name, Business Name, Email, Role (Supplier/Customer), Phone, Business Address
- [x] 12.2 Create `useAdminB2B.ts` hook submitting to `POST /api/admin/b2b-register`
- [x] 12.3 Display success toast with new account credentials after successful registration
- [x] 12.4 Add `/admin/b2b-registrasi` link to the admin sidebar

## 13. Admin Portal — Master Data CRUD

- [x] 13.1 Create `frontend/app/admin/master-data/page.tsx` with two tabs: "Kategori Produk" and "Satuan Produk"
- [x] 13.2 Create `useAdminMasterData.ts` hook with CRUD operations for categories and units via API
- [x] 13.3 Implement inline Add/Edit/Delete functionality for categories (inline row edit or modal)
- [x] 13.4 Implement inline Add/Edit/Delete functionality for units
- [x] 13.5 Add `/admin/master-data` link to the admin sidebar

## 14. Admin Portal — Transaction Ledger

- [x] 14.1 Create `frontend/app/admin/ledger/page.tsx` with granularity selector (Harian | Mingguan | Bulanan) and a summary header card
- [x] 14.2 Create `useAdminLedger.ts` hook fetching from `GET /api/admin/ledger?granularity=monthly` with re-fetch on granularity change
- [x] 14.3 Render a summary table (Period, Count, Total Revenue) and optionally a Recharts bar chart
- [x] 14.4 Add `/admin/ledger` link to the admin sidebar

## 15. Admin Layout — Sidebar Navigation Update

- [x] 15.1 Update `frontend/app/admin/layout.tsx` navLinks to include: Dashboard, Verifikasi Toko, Manajemen Pengguna, Registrasi B2B, Master Data, Laporan Transaksi

## 16. Quality Assurance & Consistency

- [x] 16.1 Verify all new components use existing CSS classes (`.btn`, `.input`, `.card`, `.modal`, `.tab`, `.toast`, `.badge`) and design tokens from `globals.css` — no new utility classes without CSS token backing
- [x] 16.2 Confirm no `__dirname`, `fs`, or `path` Node.js built-ins are used in any frontend file
- [x] 16.3 Verify the floating chat widget does not cause layout shifts or z-index conflicts with existing modals (modal z-index: 1000, toast: 9999)
- [x] 16.4 Test customer portal navigation: product card → product detail, store name link → store profile, add to cart from detail page
- [x] 16.5 Test supplier order tabs: each tab filters correctly, empty state renders when no matching orders
- [x] 16.6 Test admin slide-over: opens on row click, ESC closes it, approve/reject actions update the table
- [x] 16.7 Confirm all migration files are authored correctly without executing `php artisan migrate`
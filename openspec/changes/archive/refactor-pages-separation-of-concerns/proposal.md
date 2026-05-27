## Why

All page components in `frontend/app/` mix state management, side effects, API calls, and JSX rendering in a single monolithic file. This violates Separation of Concerns, making the code difficult to test, maintain, and reuse. As the codebase grows this pattern creates tightly coupled components that are hard to reason about.

## What Changes

- Extract all `useState`, `useEffect`, event handlers, and API/Supabase calls from each page component into a dedicated custom hook (`useXxx.ts`) collocated in the same directory.
- Extract all long Tailwind CSS class strings into a `const styles = { ... }` object at the top of the UI component file, keeping JSX clean and highly readable.
- The main component (`page.tsx`) becomes a stateless (or nearly stateless) **View** that consumes the custom hook for logic and the styles object for presentation.
- Pages in scope: all `page.tsx` files under `frontend/app/` that contain `useState`/`useEffect`:
  - `app/auth/page.tsx` → `useAuth.ts`
  - `app/dashboard/page.tsx` (ConsumerCatalogPage) → `useConsumerCatalog.ts`
  - `app/dashboard/checkout/page.tsx` → `useCheckout.ts`
  - `app/dashboard/keranjang/page.tsx` → `useKeranjang.ts`
  - `app/dashboard/lelang/page.tsx` → `useConsumerLelang.ts`
  - `app/dashboard/pesanan/page.tsx` → `useOrderList.ts`
  - `app/dashboard/scan/page.tsx` → `useScanner.ts`
  - `app/admin/dashboard/page.tsx` → `useAdminDashboard.ts`
  - `app/admin/verifikasi/page.tsx` → `useAdminVerifikasi.ts`
  - `app/supplier/dashboard/page.tsx` → `useSupplierDashboard.ts`
  - `app/supplier/lelang/page.tsx` → `useSupplierLelang.ts`
  - `app/supplier/pesanan/page.tsx` → `useSupplierPesanan.ts`
  - `app/supplier/pengiriman/page.tsx` → `useSupplierPengiriman.ts`
  - `app/supplier/produk/page.tsx` → `useSupplierProduk.ts`
  - `app/supplier/toko/page.tsx` → `useSupplierToko.ts`
- `app/page.tsx` (LandingPage) is a pure static component — no changes needed.
- No API contracts, routing, or backend changes.

## Capabilities

### New Capabilities
- `page-logic-hooks`: Custom hooks that encapsulate all stateful logic (state, effects, handlers, API calls) for each page component, returning only the data and functions the view needs.
- `page-style-constants`: Centralized Tailwind class string objects (`const styles = { ... }`) within each page file to eliminate inline class string clutter from JSX.

### Modified Capabilities
<!-- No spec-level behavioral changes — this is a pure refactor (same UI, same API calls, same user flows). -->

## Impact

- **Files modified**: 15 `page.tsx` files under `frontend/app/`
- **Files created**: 15 custom hook files (e.g., `useAuth.ts`, `useCheckout.ts`, etc.) collocated alongside their respective `page.tsx`
- **No API changes**: All existing API calls, routes, and Supabase queries remain identical
- **No UI changes**: Visual output and user flows are preserved exactly
- **Dependencies**: No new npm packages required

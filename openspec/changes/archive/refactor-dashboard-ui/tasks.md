## 1. Global Setup & Theming

- [x] 1.1 In `app/globals.css`, review or add necessary utility classes for custom animations if not natively supported by Tailwind (e.g., custom glassmorphism utilities, `animate-pulse` variations for glowing targets).
- [x] 1.2 Identify and prepare any shared custom icon sets (Lucide React) needed across the dashboard pages.

## 2. Refactoring the Catalog & Main Dashboard

- [x] 2.1 In `app/dashboard/page.tsx`, overhaul the main UI structure to implement an immersive geospatial e-commerce portal layout.
- [x] 2.2 Update the sticky filter pill bar with the new design specs (Radius Jarak, Kategori Komoditas, Tren Harga, SDG Impact Index).
- [x] 2.3 Refactor the product cards to use a multi-responsive matrix layout, incorporating floating distance tags ("⚡ 1.5 km dari lokasi Anda") and hover translation shifts (`hover:scale-105`).

## 3. Dynamic Chat Room Overhaul

- [x] 3.1 In `app/dashboard/chat/[roomId]/page.tsx`, implement a responsive split-pane layout (left panel for active chats, right panel for the main conversation).
- [x] 3.2 Update the active chat list (left panel) to feature rounded avatars, green online status dots, and message snip previews.
- [x] 3.3 Redesign the main chat box (right panel) with rounded speech bubbles (Emerald Green for sender, Off-white for incoming) and an interactive metadata header.

## 4. Shopping Cart Transformation

- [x] 4.1 In `app/dashboard/keranjang/page.tsx`, remove existing tabular borders and implement a sleek multi-section listing separated by supplier groupings.
- [x] 4.2 Introduce interactive quantity control boxes featuring micro-scaling operations (`active:scale-90`) and absolute live calculated pricing transformations without full page reloads.

## 5. Checkout & Payment Reimagining

- [x] 5.1 In `app/dashboard/checkout/page.tsx`, implement a two-column progressive layout with an embedded miniature map/pin drop for delivery in the left column.
- [x] 5.2 Build the sticky summary box on the right column utilizing translucent glassmorphism (`bg-white/95 backdrop-blur-md`) and a prominent "Lanjutkan Pembayaran" trigger button.
- [x] 5.3 In `app/dashboard/pesanan/[id]/bayar/page.tsx`, standardize multi-channel payout portals via uniform accordion groups and a secure countdown clock timer.

## 6. Order Tracking & Reverse Auction Wizard

- [x] 6.1 In `app/dashboard/pesanan/[id]/page.tsx`, build an advanced timeline mapping logistics milestones (Pesanan Dibuat -> Dipanen/Dikemas -> Dikirim -> Siap Scan/Diterima) using high-contrast text badges.
- [x] 6.2 In `app/dashboard/lelang/buat/page.tsx`, replace the monolithic form with a progressive multi-field interactive wizard panel.
- [x] 6.3 Integrate custom interactive numeric sliders for large volume demands and a file dropzone container with animated drag-and-drop feedback states.

## 7. Supply Chain Scanner Implementation

- [x] 7.1 In `app/dashboard/scan/page.tsx`, design a premium full-viewport overlay for mobile cameras.
- [x] 7.2 Implement an organic, glowing green scanner target box animation (`animate-pulse`) positioned directly over the canvas layout.
- [x] 7.3 Add floating instructional cards inside the scanner wrapper guiding users to flash the target "Traceability QR Code".

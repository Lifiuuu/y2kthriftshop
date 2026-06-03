## Why

The current Consumer Dashboard UI relies on rigid, boxy layouts and basic tabular structures that feel outdated and inconsistent with the premium, SDG-driven branding of AgriDirect. To build trust and provide a seamless, modern e-commerce and reverse auction experience, a comprehensive UI/UX overhaul is necessary. This will establish absolute visual consistency, introduce modern micro-interactions (like glassmorphism and animated components), and elevate the platform to premium web standards.

## What Changes

- **Consumer Catalog (`dashboard/page.tsx`)**: Transformed into an immersive geospatial portal with interactive sticky filter pills and a multi-responsive grid with floating distance tags.
- **Dynamic Chat Room (`dashboard/chat/[roomId]/page.tsx`)**: Refactored to a modern split-pane layout with rounded avatars, green online indicators, and rounded speech bubbles.
- **Shopping Cart (`dashboard/keranjang/page.tsx`)**: Elimination of rigid tabular borders in favor of sleek multi-section listings with interactive quantity scaling (`active:scale-90`).
- **Checkout System (`dashboard/checkout/page.tsx`)**: Two-column progressive layout with embedded miniature maps and a translucent glassmorphism summary box.
- **Reverse Auction Form (`dashboard/lelang/buat/page.tsx`)**: Replaced long forms with a progressive multi-field interactive wizard panel featuring custom numeric sliders and drag-and-drop zones.
- **Order Tracking (`dashboard/pesanan/[id]/page.tsx`)**: Added an advanced timeline system mapping live logistics processing milestones with high-contrast text badges.
- **Payment Panel (`dashboard/pesanan/[id]/bayar/page.tsx`)**: Standardized multi-channel payout portals via uniform accordion groups and a secure countdown clock.
- **Traceability Scanner (`dashboard/scan/page.tsx`)**: Designed a premium full-viewport overlay for mobile with a glowing organic scanner target box.

## Capabilities

### New Capabilities
- `consumer-dashboard-ui`: Comprehensive styling and UI component architecture guidelines for all consumer-facing dashboard pages, focusing on modern aesthetics, glassmorphism, and responsive interactions.

### Modified Capabilities
None (This is a pure UI/UX refactoring, core business logic and API endpoints remain untouched).

## Impact

- **Affected Code**: `frontend/app/dashboard/**/*.tsx` (specifically pages related to catalog, chat, keranjang, checkout, lelang, pesanan, and scan).
- **Hooks**: Pure visual changes, ensuring perfect isolation of layout files from logic hooks (`useConsumerCatalog.ts`, `useKeranjang.ts`, etc.).
- **Dependencies**: Exclusively utilizing Tailwind CSS utilities and Lucide icons without introducing heavy new component libraries.

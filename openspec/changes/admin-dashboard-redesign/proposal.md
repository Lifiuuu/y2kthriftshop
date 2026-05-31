## Why

The current Admin Role module (`/admin/*`) uses a rigid, standard template with harsh bright blue highlights that feels disconnected from AgriDirect's core brand identity and modern enterprise web standards. This overhaul will harmonize the admin dashboard with the Supplier and Customer modules, creating a cohesive, high-fidelity command center that empowers administrators with clear analytics, intuitive workflows, and a premium aesthetic matching the platform's vision for agricultural food security.

## What Changes

- Redesign the global admin layout, syncing the color palette to the core brand (Deep Slate Green `#031F10`, Deep Emerald `#0A4D26`, and Vibrant Amber `#E67E22`).
- Restructure the Left-Side Admin Navigation with sleek active pills, modernized portal badges, and a unified footer section.
- Upgrade the Advanced Analytical Analytics Dashboard (`/admin/dashboard`) with soft glowing icons, ultra-bold typography, and interactive Spot Market Order matrices.
- Overhaul the Immersive Store Verification Ledger (`/admin/verifikasi`) into a premium 2-column card layout, replacing generic list views and harsh buttons with smooth, context-aware interactive capsules.

## Capabilities

### New Capabilities
- `admin-dashboard-ui`: Core UI/UX components and layouts specific to the modernized Admin Portal.
- `admin-verification-ui`: Layout structure and interactive components for the Store Verification Ledger module.

### Modified Capabilities
- `admin-navigation`: The existing sidebar routing and layout wrapper will be structurally modified to support the new styling tokens and footer placements.

## Impact

- **Affected Code**: `frontend/app/admin/layout.tsx`, `frontend/app/admin/dashboard/page.tsx`, `frontend/app/admin/verifikasi/page.tsx`, and associated components.
- **Dependencies**: Tailwind CSS configuration (for any new custom shadows or blur utilities if not already defined globally).
- No API or backend logic changes; strictly a presentation layer overhaul.

## Context

The current Admin Dashboard module lacks the cohesive, premium visual language established in the Supplier and Consumer dashboards. The user interface currently employs generic blue palettes and rigid component structures. This design initiative will perform a comprehensive UI/UX overhaul of the Admin layout, aligning it with the AgriDirect brand identity utilizing deep forest greens, emerald highlights, and vibrant amber accents.

## Goals / Non-Goals

**Goals:**
- Completely redesign the global Admin layout wrapper (`/admin/layout.tsx`).
- Overhaul the advanced analytics dashboard (`/admin/dashboard`) with interactive matrices and soft glowing components.
- Modernize the store verification ledger (`/admin/verifikasi`) with asynchronous column layouts and sophisticated interaction capsules.
- Sync the design system with the core brand palette (Deep Slate Green `#031F10`, Emerald `#0A4D26`, Amber `#E67E22`).

**Non-Goals:**
- Modifying underlying backend logic, database structures, or Supabase queries.
- Altering the business rules for store verification or auction management.
- Creating entirely new admin modules outside of the existing application routing.

## Decisions

- **Styling Architecture**: We will continue using Tailwind CSS, relying heavily on utility classes to build complex interactive states (`group-hover`, `focus-within`, `backdrop-blur`). This ensures we do not bloat global CSS files.
- **Glassmorphism & Shadows**: The aesthetic will lean into controlled glassmorphism (using `bg-white/90 backdrop-blur-xl`) and customized soft shadows to create a premium depth-of-field, separating it from the flat blue standard.
- **Micro-Interactions**: We will replace rigid scale shifts with smooth transitions (e.g., `active:scale-[0.97]` for buttons, `group-hover:scale-105` for floating elements) to match the "canggih" web standards achieved in the Supplier dashboard.

## Risks / Trade-offs

- **Risk**: Over-engineering the UI leading to a "vibe code" feel (excessive blobs/blur).
  - **Mitigation**: We will constrain gradients and glowing elements strictly to hover states and background textures, maintaining solid, high-contrast typography for readability.
- **Risk**: Inconsistent layout rendering on mobile devices.
  - **Mitigation**: All new components will be built mobile-first, ensuring two-column grids gracefully degrade to single columns on smaller viewports.

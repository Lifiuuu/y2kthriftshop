## Context

The current Consumer Dashboard relies heavily on outdated tabular borders, rigid form layouts, and basic CSS styling that fails to provide a premium e-commerce experience. To align with AgriDirect's brand identity, all consumer dashboard pages will undergo a comprehensive UI/UX refactoring to introduce fluid layouts, glassmorphism, modern interactive components, and cohesive color palettes.

## Goals / Non-Goals

**Goals:**
- Implement a consistent, premium design system using Tailwind CSS across all 8 consumer sub-pages.
- Introduce modern UI paradigms: Split-pane chat, floating glassmorphic summaries, wizard-style progressive forms, and interactive multi-grid product catalogs.
- Ensure all logic hooks (`useConsumerCatalog.ts`, `useKeranjang.ts`, etc.) remain fully decoupled and functional without modification.

**Non-Goals:**
- No changes to backend APIs, database schemas, or core state management hooks.
- No introduction of heavy third-party UI component libraries (relying solely on custom Tailwind configurations and Lucide icons).

## Decisions

1. **Design System & Aesthetics**: Use Deep Emerald Green (`#0A4D26`) and Vibrant Amber (`#E67E22`) as primary brand colors. Implement `bg-white/95 backdrop-blur-md` for floating cards/summaries to achieve the glassmorphism effect.
2. **State Management UI**: Instead of rigid loading text, implement `animate-pulse` skeleton wrappers for loading states across the catalog and cart.
3. **Chat Layout (`chat/[roomId]/page.tsx`)**: Implement a responsive split-pane layout utilizing flexbox (`flex-col md:flex-row`). Left panel will have a fixed width on desktop (`w-80`), while the right panel takes the remaining space (`flex-1`).
4. **Form Wizard (`lelang/buat/page.tsx`)**: Break down the long form into semantic `<section>` groupings visually separated by step indicators, using custom styled range inputs for volume sliders.
5. **Traceability Scanner (`scan/page.tsx`)**: The scanner UI will use a fixed full-viewport overlay (`fixed inset-0 z-50`) with an organic glowing target box (`animate-pulse border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.5)]`).

## Risks / Trade-offs

- **Risk**: Excessive use of `backdrop-blur` and complex animations might cause performance drops on lower-end mobile devices.
  - *Mitigation*: Restrict heavy glassmorphism to key components (like the checkout summary and main headers) and use hardware-accelerated CSS properties (`transform`, `opacity`) for animations.
- **Risk**: Breaking existing logic hooks due to DOM restructuring.
  - *Mitigation*: Strictly map existing hook variables (e.g., `register`, `handleSubmit`, `isLoading`) to the new UI components without altering their invocation patterns.

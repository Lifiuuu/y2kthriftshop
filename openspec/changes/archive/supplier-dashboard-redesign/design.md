## Context

The current Supplier interface (`/supplier/*`) relies on a flat, white-box design template that does not reflect the premium nature of the AgriDirect platform. To better serve local primary sector suppliers (farmers/fishermen) and align with AgriDirect's core SDG identity, a comprehensive UI/UX structural overhaul is required. This redesign will introduce a unified design system utilizing Deep Forest Green (#0A4D26), Vibrant Amber/Gold (#E67E22), and Emerald Soft tint (#E6F4EA), along with modern features like glassmorphism, dynamic hover states, and smooth animations.

## Goals / Non-Goals

**Goals:**
- Implement a unified global design system across all `/supplier` routes using Tailwind CSS.
- Upgrade UI elements to feature modern smooth corner radiuses (`rounded-2xl`, `rounded-3xl`), borderless container segmentation, and fluid animations (`transition-all duration-300 ease-in-out`).
- Enhance specific views with complex interactive components: dynamic metric cards, columnized setting grids, skeletal image masks, interactive empty states with radar effects, and split-screen layouts.
- Maintain high performance and responsiveness across devices.

**Non-Goals:**
- Changes to backend APIs, database schemas, or core business logic.
- Modifications to user roles or routes outside of the `/supplier` ecosystem.
- Implementing real-time features beyond UI mocking (unless already supported by the backend).

## Decisions

- **Styling Strategy:** Use Tailwind CSS for all styling. We will extend the `tailwind.config.ts` (or equivalent) to define custom theme colors (`primary-forest`, `accent-amber`, `emerald-soft`) and animation utilities to ensure consistency.
- **Component Architecture:** Break down complex views into reusable React components (e.g., `SupplierMetricCard`, `OrderStreamItem`, `VerificationDropzone`). This ensures maintainability and decoupling of UI logic.
- **Glassmorphism Implementation:** Utilize Tailwind's backdrop-filter utilities (e.g., `backdrop-blur-md bg-white/10` or `bg-green-900/40` for dark themes) along with subtle borders to create the requested organic, borderless aesthetic.
- **Animations:** Prioritize pure CSS transitions and keyframes for performance. The radar scanning effect and skeletal loaders will be built using custom CSS keyframes within the Tailwind config or a global stylesheet.
- **Form Elements:** Refactor inputs from standard boxes to custom "minimalist input capsules" using Tailwind's ring utilities (`focus:ring-emerald-500/10`) to provide a sleek focus state.

## Risks / Trade-offs

- **[Performance Overhead from Animations]** → **Mitigation:** Rely on CSS-based animations (`transform`, `opacity`) rather than heavy JavaScript solutions. Ensure backdrop filters are used sparingly on large containers to prevent rendering lag on lower-end devices.
- **[Layout Shifts during Image Loading]** → **Mitigation:** Implement strict aspect ratios and default skeletal placeholder components for the Product Catalog to prevent content jumps before images fully load or when images are broken.
- **[Complexity of Split-Screen Invoice Ledger]** → **Mitigation:** Use robust CSS Grid or Flexbox structures to ensure the 2-column layout gracefully collapses into a single column on smaller screens, prioritizing the action command hub on mobile.

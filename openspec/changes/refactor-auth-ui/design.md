## Context

The current authentication pages (Sign In, Forgot Password, Update Password) have divergent layouts and visual inconsistencies. Specifically, the left branding panel shifts unexpectedly between pages and uses a low-contrast color scheme (dark blue text on dark green background). The input fields and role selection tabs are rigid and lack modern interaction feedback. We are refactoring the UI to align with a premium, tech-forward, and SDG-aligned design language.

## Goals / Non-Goals

**Goals:**
- Unify the layout structure so the left branding panel is identical across all auth pages.
- Implement high-contrast typography (white/amber on deep green) and an abstract radial grid background for the branding panel.
- Soften UI components using `rounded-2xl`, glassmorphism, and subtle drop shadows (`shadow-2xl shadow-emerald-950/5`).
- Enhance interactivity on role selection cards (Konsumen vs Pemasok) and input fields (focus rings, transitions).

**Non-Goals:**
- Changing the underlying authentication logic or Supabase integration.
- Altering routing behavior or backend API endpoints.
- Introducing new third-party UI libraries (we will stick to Tailwind CSS).

## Decisions

1. **Shared Branding Component vs Copy-Paste**: We will implement the left branding panel as a unified structure. Although we could extract it into a separate React component, since the pages are relatively simple, we will ensure the HTML/Tailwind structure is exactly identical across the three pages to maintain visual continuity without over-engineering component props.
2. **Organic Backgrounds**: We will use a Tailwind `radial-gradient` utility class overlaid with a subtle dot grid pattern to achieve the "geospatial/supply chain" aesthetic on the left panel.
3. **Interactive Form Elements**: For role selection, we will use a radio-group-like UI built with Tailwind classes, toggling active states (e.g., border color, scale, icon color) based on React state. Inputs will uniformly use `focus:ring-2 focus:ring-emerald-500` to provide immediate accessibility feedback.

## Risks / Trade-offs

- **Risk**: Extracting or modifying the layout might break mobile responsiveness if not handled carefully.
  - **Mitigation**: We will maintain the `hidden lg:flex` classes for the left panel, ensuring the mobile view remains focused purely on the authentication form, as it is currently.

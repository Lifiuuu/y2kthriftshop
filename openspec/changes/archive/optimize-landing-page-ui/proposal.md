## Why

The current UI/UX of the AgriDirect landing page has readability issues, broken imagery, and lacks the professional, modern feel necessary for a high-quality B2B/B2C agricultural marketplace. This change aims to elevate the visual aesthetic, improve conversion rates, and align the design language with UN Sustainable Development Goals (SDGs) through a modernized color palette, glassmorphism elements, and better typography.

## What Changes

- Revamp the color palette using Deep Emerald Green (#0A4D26) as primary, Warm Amber/Orange (#E67E22) as secondary, and Deep Charcoal (#1E293B) for body text.
- Modernize the global Navbar with a backdrop-blur effect on scroll.
- Redesign the Hero Section: Fix broken image, add glowing background blob animation, improve heading contrast, and add gradient hover effects to CTA buttons.
- Enhance Feature Cards ("Geospatial Matching", "Lelang Pengadaan", "Aman & Terlacak") with glassmorphism, hover lift animations, and vibrant gradient icon backdrops.
- Upgrade SDGs Section badges to use official SDG brand colors instead of monochrome.

## Capabilities

### New Capabilities
- `landing-page-ui-revamp`: Defines the requirements for the modernized landing page layout, aesthetic treatments, and interactive elements.

### Modified Capabilities


## Impact

- Frontend: `app/page.tsx` (Layout and component structural changes)
- Frontend Styles: Updates to `globals.css` or Tailwind config for the new color palette and glassmorphism utilities.
- Assets: New hero illustration/asset to replace the broken image.

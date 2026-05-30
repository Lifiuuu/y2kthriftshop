## Context
The AgriDirect landing page requires a visual and user experience overhaul to reflect its status as a premium, SDG-aligned agricultural marketplace. The current design lacks contrast, features a broken image, and uses a monochrome approach for important sections like SDG badges.

## Goals / Non-Goals

**Goals:**
- Implement a modernized color palette (Deep Emerald Green, Warm Amber, Deep Charcoal).
- Improve readability, especially on the hero section.
- Add interactive micro-animations (hover states, glassmorphism) to buttons and cards.
- Replace the broken hero asset with a high-quality visual or a CSS-based glowing placeholder.

**Non-Goals:**
- Completely rewriting the underlying React component logic.
- Altering the backend APIs or routing structure.

## Decisions
- **Tailwind CSS Utility Classes**: We will use inline Tailwind classes for glassmorphism (`backdrop-blur`, `bg-white/10`) and hover states to avoid creating overly complex custom CSS rules, keeping the styling tightly coupled with the markup.
- **Color Palette Variables**: Instead of hardcoding hex colors, we will use Tailwind's arbitrary values or define them in `globals.css` if necessary, though inline arbitrary values (e.g., `text-[#0A4D26]`) provide the fastest implementation for this specific revamp.

## Risks / Trade-offs
- **Risk**: Performance impact from excessive animations/blurs.
  - **Mitigation**: Use hardware-accelerated CSS properties (`transform`, `opacity`) and restrict heavy blurs to specific elements like the navbar and hero blob.

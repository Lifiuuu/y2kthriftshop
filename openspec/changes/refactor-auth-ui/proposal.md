## Why

The current authentication UI pages (Sign In, Sign Up, Forgot Password) suffer from inconsistent layouts, poor contrast (dark blue on dark green), and a rigid, standard template look. To elevate the platform's user experience and build trust, we need to unify the authentication flow with a premium, dynamic, and modern design that aligns perfectly with our brand's eco-friendly SDG mission and tech-forward marketplace aesthetic.

## What Changes

- Standardize a dynamic, full-height left branding panel across all authentication pages featuring an organic mesh/grid background, clear typography, and micro-stats badges.
- Refactor the main form containers to use a sleeker, floating glassmorphism effect with rounded corners (`rounded-2xl`) and soft drop shadows.
- Upgrade the user role selection (Konsumen vs Pemasok) from rigid boxes to highly interactive cards with visual feedback (border color shift, inner glow).
- Unify input field styling with crisp borders, absolute-positioned icons, and consistent focus rings (`focus:ring-2 focus:ring-emerald-500`).
- Ensure consistent spacing, typography (using white and amber/gold accents for readability), and CSS transitions for all interactive elements.

## Capabilities

### New Capabilities
- `auth-ui-refactor`: Standardized, premium UI components and layout structures specifically for the authentication flow (Sign In, Sign Up, Forgot/Update Password).

### Modified Capabilities
- (None. This is a purely visual UI/UX refactoring; backend authentication requirements and core capabilities remain unchanged.)

## Impact

- `app/auth/page.tsx`
- `app/auth/forgot-password/page.tsx`
- `app/auth/update-password/page.tsx`
- `app/globals.css` (potentially adding new utility classes or standardizing auth-specific tokens)

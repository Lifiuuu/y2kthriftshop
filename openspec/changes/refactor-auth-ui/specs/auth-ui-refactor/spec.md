## ADDED Requirements

### Requirement: Unified Authentication Branding Panel
The system SHALL display an identical, full-height left branding panel on all authentication pages (Sign In, Sign Up, Forgot Password) for desktop/lg screens.

#### Scenario: User visits any auth page on desktop
- **WHEN** the user navigates to `/auth`, `/auth/forgot-password`, or `/auth/update-password` on a screen `lg` or larger
- **THEN** the left side of the screen MUST display a dark green organic grid background with high-contrast white and amber typography.

### Requirement: Interactive Role Selection UI
The system SHALL provide interactive, card-based UI elements for selecting user roles (Konsumen vs Pemasok) instead of plain buttons or dropdowns.

#### Scenario: User selects a role during Sign Up
- **WHEN** the user clicks on the "Konsumen" or "Pemasok" role card
- **THEN** the active card MUST visually distinguish itself with an emerald ring border, an active background tint, and a subtle icon scale animation.

### Requirement: Consistent Input Field Styling
The system SHALL standardize all form input fields across auth pages to use uniform borders, background colors, and active focus states.

#### Scenario: User focuses an input field
- **WHEN** the user focuses on any text or password input field
- **THEN** the input MUST display a 2px emerald-500 focus ring and smooth transition.

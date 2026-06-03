## ADDED Requirements

### Requirement: Premium Dashboard Greeting
The dashboard SHALL display an energetic premium interface greeting with localized business stats.

#### Scenario: Viewing the Dashboard
- **WHEN** a supplier navigates to `/supplier/dashboard`
- **THEN** they see the updated premium greeting containing their localized stats.

### Requirement: Re-engineered Metric Cards
The metric cards ("PESANAN AKTIF", "TOTAL PRODUK") SHALL use floating icons, vibrant circular gradients, and crisp large counter fonts.

#### Scenario: Metric Card Display
- **WHEN** the dashboard metrics load
- **THEN** the cards render with deep background shadows and floating icon gradients.

### Requirement: High-end Verification Banner
The shop verification alert SHALL render as a high-end security card embedded with verification badges.

#### Scenario: Verified Shop Banner
- **WHEN** the supplier's shop is verified
- **THEN** the high-end verification card is displayed instead of the plain green alert.

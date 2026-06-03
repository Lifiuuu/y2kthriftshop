## ADDED Requirements

### Requirement: Global Design System Application
The system SHALL apply the new global design system (Deep Forest Green, Vibrant Amber/Gold, Emerald Soft tint) across all supplier pages.

#### Scenario: UI Theme Rendering
- **WHEN** a user visits any `/supplier` route
- **THEN** the components render with the defined color palette, smooth corner radiuses, and glassmorphism utilities.

### Requirement: Sidebar Navigation Update
The sidebar navigation SHALL use soft organic tabs with glassmorphism and left accent borders instead of sharp pills.

#### Scenario: Active Sidebar Tab
- **WHEN** a user navigates to a specific supplier module
- **THEN** the corresponding sidebar tab displays a left accent border and an active soft background state.

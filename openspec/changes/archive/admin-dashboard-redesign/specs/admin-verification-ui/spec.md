## ADDED Requirements

### Requirement: Immersive Store Verification Ledger
The system SHALL display the store verification queue (`/admin/verifikasi`) utilizing a premium two-column card layout with floating elevations, replacing the legacy plain white boxes.

#### Scenario: Viewing verification queue
- **WHEN** the admin visits `/admin/verifikasi`
- **THEN** store details are displayed in an asymmetric two-column configuration with geolocation metadata enclosed in distinct pill frames.

### Requirement: Interactive Decision Engine Capsules
The system SHALL implement solid emerald green interaction capsules for "Approve" actions and clean slate-red outlines for "Reject" actions, incorporating smooth scaling transitions.

#### Scenario: Approving a store
- **WHEN** the admin hovers over or clicks the "Verifikasi" button
- **THEN** the button scales smoothly (`active:scale-[0.97]`) and transitions its deep emerald background color without abrupt layout shifts.

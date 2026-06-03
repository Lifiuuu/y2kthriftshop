## ADDED Requirements

### Requirement: Floating chat widget is globally accessible on the customer portal
A `<FloatingChat>` widget SHALL be rendered once in the customer dashboard layout, anchored to the bottom-right corner of the viewport (position fixed). It SHALL be toggled open/closed by clicking its trigger button. The widget SHALL persist across route navigations without losing its open/closed state.

#### Scenario: Floating chat button is visible on all customer portal pages
- **WHEN** an authenticated customer is on any page within `/dashboard/**`
- **THEN** a circular floating action button with a chat icon is visible at the bottom-right corner of the screen

#### Scenario: Clicking the floating button opens the chat panel
- **WHEN** the customer clicks the floating chat button (closed state)
- **THEN** a chat panel slides up or expands above the button, showing available conversations or a prompt to start a new chat

#### Scenario: Clicking again closes the chat panel
- **WHEN** the chat panel is open and the customer clicks the floating button again
- **THEN** the chat panel collapses/hides and the floating button returns to its default icon state

#### Scenario: Widget state is preserved during page navigation
- **WHEN** the chat panel is open and the customer navigates to a different page within `/dashboard/**`
- **THEN** the chat panel remains open (or closed) as it was before navigation — no remount occurs

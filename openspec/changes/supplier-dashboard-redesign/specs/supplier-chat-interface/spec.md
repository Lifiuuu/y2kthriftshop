## ADDED Requirements

### Requirement: Split Chat Dashboard
The chat interface SHALL be structured as a standard web-scale split messenger dashboard.

#### Scenario: Viewing Chat
- **WHEN** a supplier navigates to `/supplier/chat`
- **THEN** they are presented with a split-screen view featuring a chat list on one side and the active conversation on the other.

### Requirement: Enhanced Chat Bubbles
Chat list bubbles SHALL display verified buyer tags, active geolocated distance stamps, and unread notification glowing badge counts.

#### Scenario: Unread Verified Buyer Message
- **WHEN** a supplier receives a message from a verified buyer
- **THEN** the chat list item displays the buyer's verified tag, distance stamp, and a glowing unread count badge.

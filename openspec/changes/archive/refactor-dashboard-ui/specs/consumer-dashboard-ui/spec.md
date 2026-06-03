## Requirements

### Requirement: Consumer Dashboard Theme Consistency
The entire Consumer Dashboard (`/dashboard/*`) must strictly adhere to the defined AgriDirect design system and color palette.

#### Scenario: Visual Loading
- **WHEN** any dashboard component is loading data (e.g., catalog, cart, orders)
- **THEN** a modern `animate-pulse` skeleton wrapper should be displayed instead of basic text indicators.

### Requirement: Dynamic Catalog UI
The consumer catalog page (`/dashboard`) must present products in a modern, multi-responsive matrix layout.

#### Scenario: Interacting with the Catalog
- **WHEN** the user hovers over a product card
- **THEN** the card must exhibit an instantaneous translation shift (`hover:scale-105`) and display floating distance tags (e.g., "⚡ 1.5 km").

### Requirement: Split-Pane Chat Interface
The chat room (`/dashboard/chat/[roomId]`) must adopt a responsive split-pane layout to ensure maximum screen real estate utilization on desktop.

#### Scenario: Desktop vs Mobile Chat
- **WHEN** the chat room is accessed on a desktop screen
- **THEN** a split-pane layout is displayed showing active chats on the left and the message stream on the right.

### Requirement: Checkout Progressive Layout
The checkout system (`/dashboard/checkout`) must guide the user intuitively using a progressive two-column layout.

#### Scenario: Viewing Checkout Summary
- **WHEN** the user proceeds to checkout
- **THEN** a sticky translucent glassmorphism pricing sheet is visible on the right column containing the final CTA ("Lanjutkan Pembayaran").

### Requirement: Progressive Form UI
Data entry interfaces like the Reverse Auction Form (`/dashboard/lelang/buat`) must not rely on long, monolithic forms.

#### Scenario: Entering Large Volume Demands
- **WHEN** a consumer specifies product volume demands
- **THEN** they interact with custom interactive numeric sliders or toggle selectors instead of plain text input fields.

### Requirement: Immersive Scanner Overlay
The supply chain scanner (`/dashboard/scan`) must act as a modern full-viewport camera overlay.

#### Scenario: Initiating a Scan
- **WHEN** the user opens the QR scanner
- **THEN** a glowing green organic scanner target box animation is positioned over the camera feed layout.

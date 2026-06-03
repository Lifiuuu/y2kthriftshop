## Why

The current Supplier Role UI (`/supplier/*`) utilizes a rigid, flat, white-box template that lacks the premium feel necessary for a high-end supply-chain management dashboard. This redesign is needed to empower local primary sector suppliers (farmers/fishermen) with modern data clarity, utilizing dynamic aesthetics and smooth interactions while remaining deeply unified with AgriDirect's core SDG identity.

## What Changes

- **Global Design System**: Implementation of a new palette (Deep Forest Green, Vibrant Amber/Gold, Emerald Soft tint), modern smooth corner radiuses, glassmorphism, and fluid hover animations.
- **Left Sidebar**: Replacement of sharp pills with soft organic tabs featuring glassmorphism and left accent borders, alongside revamped profile and logout buttons.
- **Supplier Dashboard**: Introduction of a premium greeting, re-engineered metric cards with floating icons and circular gradients, and a high-end verification banner.
- **Store Configuration**: Transformation of settings into a sleek, columnized card grid system with minimalist input capsules and dedicated QRIS/verification dropzones.
- **Product Catalog**: Addition of a default skeletal placeholder for broken images, zero-border glass shelf cards with absolute status pills, and bottom button split utility trays.
- **Reverse Auction Board**: A complete makeover of the empty state with interactive vector animations and radar scan effects, plus dynamic layouts for active bids with countdowns and sliders.
- **Order Streams**: Decoupled order stream item strips with vibrant pastel tag chips and sleek filled arrow buttons for expanding details.
- **Invoice Ledger**: A high-efficiency 2-column split-screen layout separating order info/items from the logistics status and action command hub.
- **Integrated Messenger**: Transition to a standard web-scale split chat dashboard featuring verified buyer tags, geolocated distance stamps, and glowing badge counts.

## Capabilities

### New Capabilities
- `supplier-global-ui`: The global design system, color palette, animations, and the left sidebar navigation panel overhaul.
- `supplier-dashboard`: The main supplier overview home, including metric cards and shop verification banner.
- `supplier-store-settings`: The store configuration view, form inputs, and image dropzones for QRIS/verification assets.
- `supplier-product-catalog`: The live stock commodity catalog, including product cards and skeletal placeholders.
- `supplier-auction-board`: The reverse auction board room, including the interactive empty state and dynamic bid structures.
- `supplier-orders-management`: The incoming order streams and granular order invoice ledger layouts.
- `supplier-chat-interface`: The integrated messenger stream split chat dashboard.

### Modified Capabilities

## Impact

- **Frontend Code (`frontend/app/supplier/*`)**: Complete overhaul of UI components, styles, and layouts.
- **Tailwind Configuration**: Potential additions to the `tailwind.config.js` to support new colors, animations, and border-radius settings.
- **State Management/Data Hooks**: Adjustments to how data is passed to components to support new interactive elements (e.g., price offer sliders, active countdowns).

## ADDED Requirements

### Requirement: Decoupled Order Streams
The incoming order list SHALL be presented as decoupled stream item strips with vibrant pastel tag chips for status badges.

#### Scenario: Viewing Incoming Orders
- **WHEN** a supplier navigates to `/supplier/pesanan`
- **THEN** the orders are listed as distinct strips featuring pastel status badges.

### Requirement: Action Expanding Buttons
Order stream items SHALL feature a sleek, filled arrow button that expands smoothly into secondary management windows.

#### Scenario: Expanding Order Details
- **WHEN** a user clicks the expand action button on an order
- **THEN** secondary order details are revealed smoothly.

### Requirement: Split-Screen Invoice Ledger
The granular order invoice (`/supplier/pesanan/[id]`) SHALL be organized into a 2-column split-screen layout separating order items from logistics status.

#### Scenario: Viewing Order Invoice
- **WHEN** a supplier views a specific order's invoice
- **THEN** the interface displays order details on the left and a logistics action hub on the right.

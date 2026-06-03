## ADDED Requirements

### Requirement: Store profile page shows store info and product etalase
The system SHALL provide a dynamic route `/dashboard/store/[id]` that displays the public profile of a supplier store. The page SHALL fetch data from `GET /api/stores/{id}` (store info) and `GET /api/stores/{id}/products` (product listing). The page MUST display: store name, store description/branding text, store location/address, and a product grid (etalase) of all active products from that store.

#### Scenario: Customer visits a store profile from a product card
- **WHEN** the customer clicks the store name on a product card in the catalog
- **THEN** the browser navigates to `/dashboard/store/{storeId}`

#### Scenario: Store profile page renders store information
- **WHEN** the page loads for a valid store ID
- **THEN** the page shows the store's name, description, address, and a grid of their active products

#### Scenario: Clicking a product in the etalase opens product detail
- **WHEN** the customer clicks a product card in the store etalase
- **THEN** the customer is navigated to `/dashboard/product/{productId}`

#### Scenario: Store with no active products shows empty state
- **WHEN** a store has no active products
- **THEN** the etalase section shows an empty state message (e.g., "Toko ini belum memiliki produk aktif")

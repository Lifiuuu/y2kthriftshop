## ADDED Requirements

### Requirement: Product detail page renders full product information
The system SHALL provide a dynamic route `/dashboard/product/[id]` that displays complete product information for a given product ID. The page SHALL fetch data from `GET /api/products/{id}`. The page MUST display: a large hero image (or placeholder), product name, description, price per unit, current stock, category, an "Tambah ke Keranjang" (Add to Cart) button, and a "Chat Penjual" (Chat Seller) button.

#### Scenario: Customer opens a product detail page
- **WHEN** a customer navigates to `/dashboard/product/{validId}`
- **THEN** the page renders the product's name, image, price, unit, stock, description, and store name

#### Scenario: Add to cart from product detail page
- **WHEN** the customer clicks "Tambah ke Keranjang" on the product detail page
- **THEN** the product is added to the cart and a success toast notification appears

#### Scenario: Product out of stock shows disabled button
- **WHEN** the product's `stock` is 0
- **THEN** the "Tambah ke Keranjang" button is disabled and labelled "Stok Habis"

#### Scenario: Chat seller button redirects to chat
- **WHEN** the customer clicks "Chat Penjual"
- **THEN** the customer is navigated to the existing chat feature with that store pre-selected

#### Scenario: Store name is a link to store profile
- **WHEN** the product detail page renders
- **THEN** the store name is displayed as a clickable link pointing to `/dashboard/store/{storeId}`

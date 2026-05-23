## ADDED Requirements

### Requirement: Supplier Product CRUD
The system SHALL allow a verified supplier to create, read, update, and delete products in their store catalog. Each product SHALL include: name, category (one of: sayur, buah, ikan, daging, produk peternakan), price per kg (numeric, > 0), stock quantity (integer, ≥ 0), unit (default: kg), and at least one photo (image upload, max 5 MB, JPEG/PNG/WebP).

#### Scenario: Successful product creation
- **WHEN** a verified supplier submits the product form with all required fields and a valid photo
- **THEN** the system SHALL insert a new row into `products` with `store_id` set to the supplier's store ID, `is_active = true`, and SHALL display the product in the supplier's catalog management page

#### Scenario: Product stock set to zero deactivates listing
- **WHEN** a supplier updates a product's stock to 0
- **THEN** the system SHALL set `products.is_active = false` and the product SHALL no longer appear in consumer-facing search results

#### Scenario: Supplier deletes product
- **WHEN** a supplier confirms deletion of a product via the two-step confirmation dialog
- **THEN** the system SHALL set `products.is_active = false` (soft delete) and remove it from all consumer views. Open orders referencing this product SHALL retain their snapshot data.

### Requirement: Consumer Geospatial Product Listing
The system SHALL display a product catalog to consumers that is filtered and sorted by proximity. The system SHALL obtain the consumer's GPS coordinates via the browser Geolocation API. The system SHALL calculate the Haversine distance between each product's `stores.location_lat/long` and the consumer's coordinates, filter out products beyond the consumer's selected radius (default: 50 km, user-configurable: 5, 10, 25, 50, 100 km), and sort results ascending by distance.

#### Scenario: Products displayed by proximity
- **WHEN** a consumer opens the catalog after granting location permission
- **THEN** the system SHALL display only products from stores within the selected radius, sorted nearest first, each card showing product name, photo, price/kg, store name, and distance in km

#### Scenario: Consumer denies location permission
- **WHEN** a consumer denies the browser location permission prompt
- **THEN** the system SHALL display an informational banner "Aktifkan lokasi untuk melihat produk terdekat" and SHALL fall back to displaying all active products sorted by most recently updated

#### Scenario: Category filter applied
- **WHEN** a consumer selects a category filter (e.g., "Ikan")
- **THEN** the system SHALL re-query the database with the category constraint and update the listing without a full page reload

### Requirement: Product Search
The system SHALL provide a text search input on the catalog page that filters product listings by product name (case-insensitive, partial match using PostgreSQL ILIKE).

#### Scenario: Partial name search returns results
- **WHEN** a consumer types "cabe" in the search input
- **THEN** the system SHALL display all active products within the radius whose name contains "cabe" (case-insensitive), sorted by distance

#### Scenario: No results found
- **WHEN** a search query returns zero matching products within the selected radius
- **THEN** the system SHALL display an empty state illustration with the message "Tidak ada produk ditemukan di sekitar lokasimu"

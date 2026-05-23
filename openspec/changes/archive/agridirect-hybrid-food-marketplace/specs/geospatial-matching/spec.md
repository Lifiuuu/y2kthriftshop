## ADDED Requirements

### Requirement: Haversine Distance Calculation
The system SHALL calculate the great-circle distance between two GPS coordinate pairs using the Haversine formula implemented as a PostgreSQL function or inline SQL expression. The formula is: `D = 2R × arcsin(√(sin²((lat2−lat1)/2) + cos(lat1) × cos(lat2) × sin²((lon2−lon1)/2)))` where R = 6371 km. All lat/long values SHALL be converted to radians before calculation.

#### Scenario: Distance calculation accuracy
- **WHEN** the system calculates the distance between two known coordinate pairs
- **THEN** the result SHALL deviate by no more than 0.1 km from the reference distance computed by Google Maps Directions API for the same straight-line pair

### Requirement: Bounding-Box Pre-filter
Before applying the full Haversine formula, the system SHALL apply a latitude/longitude bounding box pre-filter to eliminate rows that are clearly outside the maximum radius, reducing the number of rows subject to the expensive trigonometric calculation. The bounding box delta SHALL be computed as: `Δlat = radius_km / 111.0`, `Δlon = radius_km / (111.0 × cos(lat_radians))`.

#### Scenario: Bounding box reduces computation
- **WHEN** a consumer with radius = 10 km queries a database with 10,000 store entries spread across Indonesia
- **THEN** the bounding box WHERE clause SHALL reduce the candidate set to fewer than 500 rows before Haversine is applied

### Requirement: Consumer Radius Configuration
The system SHALL allow a consumer to select their preferred search radius from a dropdown on the catalog and RFQ board pages. Options SHALL be: 5 km, 10 km, 25 km, 50 km (default), 100 km. The selected radius SHALL be persisted in localStorage and applied to all subsequent queries in the same session.

#### Scenario: Radius selection persists across navigation
- **WHEN** a consumer selects radius = 10 km on the catalog page and navigates to the RFQ board
- **THEN** the RFQ board SHALL also apply a 10 km radius filter using the same stored preference

### Requirement: Supplier RFQ Radius Matching
The system SHALL apply geospatial radius matching to the supplier's RFQ board: only open `requests` whose `location_lat/long` (consumer's position) is within the supplier's store radius (default: 50 km from `stores.location_lat/long`) SHALL be displayed.

#### Scenario: Supplier sees only nearby RFQs
- **WHEN** a supplier with store coordinates in Surabaya opens the RFQ board
- **THEN** the system SHALL display only open requests from consumers within 50 km of the supplier's store, sorted by distance ascending

### Requirement: Delivery Fee Calculation
The system SHALL calculate the delivery fee at checkout as `max(distance_km × 2000, 5000)` (Rp per km, minimum Rp 5,000). The calculated `delivery_distance_km` SHALL be stored in `orders.delivery_distance_km`.

#### Scenario: Delivery fee calculated correctly
- **WHEN** the checkout page loads for an order with a supplier located 7 km from the consumer
- **THEN** the system SHALL display a delivery fee of Rp 14,000 (7 × 2,000) and store `delivery_distance_km = 7`

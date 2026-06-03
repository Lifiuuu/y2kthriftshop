## ADDED Requirements

### Requirement: Database schema extended with categories, units, and product description
The system SHALL include three new Laravel migration files. No migration SHALL be auto-executed. The migrations SHALL cover: (1) a `categories` table, (2) a `units` table, (3) adding `description` column and converting `category`/`unit` columns on `products` to reference the new tables.

#### Scenario: Categories migration file exists and is correct
- **WHEN** the user runs `php artisan migrate` manually
- **THEN** a `categories` table is created with columns: `id` (UUID PK), `name` (string), `slug` (string unique), `created_at`, `updated_at`

#### Scenario: Units migration file exists and is correct
- **WHEN** the user runs `php artisan migrate` manually
- **THEN** a `units` table is created with columns: `id` (UUID PK), `name` (string), `symbol` (string), `created_at`, `updated_at`

#### Scenario: Products description column is added
- **WHEN** the user runs `php artisan migrate` manually
- **THEN** the `products` table gains a nullable `text` column named `description`

#### Scenario: Products category column is changed from enum to string
- **WHEN** the user runs `php artisan migrate` manually
- **THEN** the `products.category` column is changed from an `enum` to a `string` type allowing any category slug value

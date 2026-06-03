## MODIFIED Requirements

### Requirement: Product add/edit form uses DB-driven category and unit dropdowns
The supplier product add/edit form SHALL fetch available categories from `GET /api/categories` and available units from `GET /api/units` instead of using hardcoded frontend arrays. Both fields SHALL be implemented as `<select>` dropdown controls — free-text input for these fields is PROHIBITED. The canonical unit options (Kilogram, Gram, Liter, Kuintal, Ton, Ikat, Pcs/Kemasan) SHALL match the seeded values in the `units` table. The form SHALL also include a `description` (textarea) field for product description text that is persisted to the `products.description` column.

#### Scenario: Category dropdown is populated from API
- **WHEN** the supplier opens the product add/edit modal
- **THEN** the category dropdown options are fetched from `GET /api/categories` and rendered as `<option>` elements

#### Scenario: Unit dropdown is populated from API
- **WHEN** the supplier opens the product add/edit modal
- **THEN** the unit dropdown options are fetched from `GET /api/units` and include: Kilogram (kg), Gram (g), Liter (L), Kuintal, Ton, Ikat, Pcs/Kemasan

#### Scenario: Free-text input for unit is not rendered
- **WHEN** the product form is open
- **THEN** no free-text `<input>` exists for the unit field — only a `<select>` dropdown

#### Scenario: Product description is included in the form
- **WHEN** the supplier opens the product add/edit modal
- **THEN** a textarea field labelled "Deskripsi Produk" is visible and its value is sent to the API on save

#### Scenario: Existing product description is pre-filled on edit
- **WHEN** the supplier opens the edit modal for an existing product that has a description
- **THEN** the description textarea is pre-filled with the existing description text

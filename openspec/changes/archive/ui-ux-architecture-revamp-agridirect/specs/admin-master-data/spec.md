## ADDED Requirements

### Requirement: Admin can CRUD product categories and units
The system SHALL provide a new admin page at `/admin/master-data` with two tabs: "Kategori Produk" and "Satuan Produk". Each tab SHALL display a list of existing entries with Add, Edit, and Delete actions. All changes SHALL be persisted via `POST/PUT/DELETE /api/admin/categories` and `POST/PUT/DELETE /api/admin/units` endpoints.

#### Scenario: Admin views the list of categories
- **WHEN** the admin opens the "Kategori Produk" tab
- **THEN** all existing product categories from the database are listed with their name and slug

#### Scenario: Admin adds a new category
- **WHEN** the admin fills in the category name and clicks "Tambah Kategori"
- **THEN** a new category is created in the database and appears in the list

#### Scenario: Admin edits an existing category
- **WHEN** the admin clicks the edit icon on a category and changes its name
- **THEN** the category name is updated in the database and reflected in the list

#### Scenario: Admin deletes a category
- **WHEN** the admin clicks delete on a category and confirms the action
- **THEN** the category is removed from the database and the list updates immediately

#### Scenario: Admin views the list of units
- **WHEN** the admin opens the "Satuan Produk" tab
- **THEN** all existing product units from the database are listed with name and symbol

#### Scenario: Frontend product forms use DB-driven lists
- **WHEN** a supplier or admin opens the product add/edit form
- **THEN** the category and unit dropdown options are fetched from `GET /api/categories` and `GET /api/units`, not from hardcoded frontend arrays

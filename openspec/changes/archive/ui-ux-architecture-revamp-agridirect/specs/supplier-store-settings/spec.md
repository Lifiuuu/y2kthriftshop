## MODIFIED Requirements

### Requirement: Supplier store settings page is a structured Edit Form
The supplier store settings page (`/supplier/toko`) SHALL be redesigned as a clean, structured edit form. The form MUST include: store profile photo upload, store name (text input), store description (textarea, for branding/marketing copy), and store address (text input with optional map picker). Saving the form SHALL call `PUT /api/stores/{id}` with the updated fields. The page SHALL NOT render as a registration-only wizard — it MUST function as an edit form for both new and existing stores.

#### Scenario: Supplier opens the store settings page
- **WHEN** a verified or unverified supplier navigates to `/supplier/toko`
- **THEN** a form pre-filled with current store data (name, description, address, photo) is displayed

#### Scenario: Supplier uploads a store profile photo
- **WHEN** the supplier clicks the photo upload area and selects an image file
- **THEN** the image is previewed in the UI before saving

#### Scenario: Supplier saves updated store information
- **WHEN** the supplier edits the store name or description and clicks "Simpan"
- **THEN** the changes are persisted via `PUT /api/stores/{id}` and a success toast appears

#### Scenario: Description field accepts multi-line branding text
- **WHEN** the supplier types a multi-line description in the textarea
- **THEN** the text is preserved as-is including line breaks when saved and retrieved

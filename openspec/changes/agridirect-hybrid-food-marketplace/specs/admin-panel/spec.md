## ADDED Requirements

### Requirement: Admin Supplier Verification Queue
The system SHALL provide an admin-only route group (`/admin`) accessible exclusively to users with `profiles.role = 'admin'`. The admin dashboard SHALL display a paginated list of all stores with `verified = false`, showing: store name, owner name, address, registration date, and action buttons (Verifikasi / Tolak).

#### Scenario: Admin accesses verification queue
- **WHEN** an authenticated admin navigates to `/admin/verifikasi`
- **THEN** the system SHALL display all unverified stores in a table, ordered by `created_at` ascending (oldest first), with 20 rows per page

#### Scenario: Non-admin blocked from admin routes
- **WHEN** a user with `role ≠ 'admin'` attempts to access any `/admin/*` route
- **THEN** the Next.js middleware SHALL redirect them to `/403` with message "Akses ditolak"

### Requirement: Admin Approve Supplier
The system SHALL allow an admin to approve a supplier's store, setting `stores.verified = true` and triggering a verification-approved notification to the supplier.

#### Scenario: Admin approves store
- **WHEN** an admin clicks "Verifikasi" on a pending store entry
- **THEN** the system SHALL update `stores.verified = true`, insert a `notifications` row for the supplier with `type = 'verification_approved'`, and remove the store from the pending list

### Requirement: Admin Reject Supplier
The system SHALL allow an admin to reject a supplier's verification request by providing a reason. The store SHALL remain `verified = false` and the supplier SHALL be notified with the rejection reason.

#### Scenario: Admin rejects store with reason
- **WHEN** an admin clicks "Tolak", enters a rejection reason in the dialog, and confirms
- **THEN** the system SHALL insert a `notifications` row for the supplier with `type = 'verification_rejected'` and the rejection reason in the `message` field; the store SHALL remain in `verified = false` state; the admin SHALL be able to re-review and approve the same store later

### Requirement: Admin Platform Overview Dashboard
The system SHALL provide an admin dashboard summary page showing key platform metrics: total registered suppliers, total verified suppliers, total customers, total orders (with breakdown by status), and total RFQs (open vs. closed).

#### Scenario: Admin views platform metrics
- **WHEN** an admin navigates to `/admin/dashboard`
- **THEN** the system SHALL display aggregate counts fetched from the database, refreshed on each page load, in a card-based layout

## ADDED Requirements

### Requirement: Supplier must be redirected to supplier dashboard after registration
After a supplier completes registration and the backend profile is confirmed, the system SHALL navigate the supplier to `/supplier/dashboard` without relying on a reactive state-watcher.

#### Scenario: Supplier registers successfully
- **WHEN** a user selects "Pemasok" role and completes the registration form
- **THEN** the system creates a Supabase Auth user with `user_metadata.role = "supplier"`
- **THEN** the system calls `POST /api/auth/register` and receives a profile with `role: "supplier"`
- **THEN** the system navigates the user to `/supplier/dashboard`

#### Scenario: Customer registers successfully
- **WHEN** a user selects "Konsumen" role and completes the registration form
- **THEN** the system creates a Supabase Auth user with `user_metadata.role = "customer"`
- **THEN** the system calls `POST /api/auth/register` and receives a profile with `role: "customer"`
- **THEN** the system navigates the user to `/dashboard`

#### Scenario: Redirect happens even if AuthContext state has not yet updated
- **WHEN** `refreshProfile()` returns the fetched profile object
- **THEN** the system reads `role` from the returned profile directly (not from React state)
- **THEN** the system performs the redirect imperatively via `router.push()`

#### Scenario: Supplier already authenticated opens the auth page
- **WHEN** a supplier with an active session and a loaded profile navigates to `/auth`
- **THEN** the system redirects them to `/supplier/dashboard`

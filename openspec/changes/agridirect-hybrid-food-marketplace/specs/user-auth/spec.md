## ADDED Requirements

### Requirement: User Registration
The system SHALL allow a visitor to register a new account by providing full name, email, password, and selecting a role (supplier or customer). The chosen role SHALL be stored in the `profiles.role` field and SHALL NOT be changeable after registration without admin intervention.

#### Scenario: Successful customer registration
- **WHEN** a visitor submits the registration form with a unique email, a password ≥ 8 characters, and role = `customer`
- **THEN** the system SHALL create a new Supabase Auth user and a corresponding `profiles` row with `role = 'customer'`, and redirect the user to the consumer dashboard

#### Scenario: Successful supplier registration
- **WHEN** a visitor submits the registration form with a unique email, a password ≥ 8 characters, and role = `supplier`
- **THEN** the system SHALL create a new Supabase Auth user and a corresponding `profiles` row with `role = 'supplier'`, and redirect the user to the supplier dashboard with a prompt to complete store setup

#### Scenario: Duplicate email rejected
- **WHEN** a visitor submits the registration form with an email already registered in the system
- **THEN** the system SHALL display an inline error "Email sudah terdaftar" and SHALL NOT create a new account

#### Scenario: Weak password rejected
- **WHEN** a visitor submits a password shorter than 8 characters
- **THEN** the system SHALL display a real-time validation error before form submission

### Requirement: User Login
The system SHALL allow a registered user to log in with email and password. On successful login, the system SHALL issue a Supabase JWT session and SHALL redirect the user to the role-appropriate dashboard (`/dashboard` for customer, `/supplier/dashboard` for supplier).

#### Scenario: Successful login
- **WHEN** a registered user submits valid email and password
- **THEN** the system SHALL establish an authenticated session, store the JWT in a secure HTTP-only cookie or Supabase session store, and redirect to the role-appropriate dashboard

#### Scenario: Invalid credentials rejected
- **WHEN** a user submits an unrecognised email or incorrect password
- **THEN** the system SHALL display the error "Email atau kata sandi salah" and SHALL NOT establish a session

#### Scenario: Session persistence on refresh
- **WHEN** an authenticated user refreshes the browser
- **THEN** the system SHALL restore the session without requiring re-login, provided the JWT has not expired

### Requirement: JWT Session and Silent Refresh
The system SHALL use Supabase Auth JWT tokens for all authenticated API requests. The frontend SHALL attach the Bearer token to every Laravel API call. The system SHALL silently refresh the access token before it expires using `supabase.auth.onAuthStateChange`.

#### Scenario: Token refresh before expiry
- **WHEN** the Supabase access token is within 60 seconds of expiry and the user performs any action
- **THEN** the system SHALL automatically obtain a new access token without logging the user out

### Requirement: Role-Based Access Control
The system SHALL enforce role-based access at three layers: Next.js route middleware (redirect unauthenticated or wrong-role users), Laravel API middleware (validate JWT and `role` claim), and Supabase RLS (row-level data isolation).

#### Scenario: Supplier accessing consumer route
- **WHEN** a logged-in supplier navigates to `/dashboard` (consumer area)
- **THEN** the system SHALL redirect them to `/supplier/dashboard`

#### Scenario: Unauthenticated API call
- **WHEN** any request is made to a protected Laravel API endpoint without a valid Bearer token
- **THEN** the API SHALL return HTTP 401 Unauthorized

### Requirement: Logout
The system SHALL allow an authenticated user to log out, which SHALL invalidate the local Supabase session and redirect the user to the landing page.

#### Scenario: Successful logout
- **WHEN** a logged-in user clicks "Keluar" (Logout)
- **THEN** the system SHALL call `supabase.auth.signOut()`, clear local session storage, and redirect to `/`

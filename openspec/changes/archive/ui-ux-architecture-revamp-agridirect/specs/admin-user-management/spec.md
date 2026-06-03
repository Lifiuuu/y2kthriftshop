## ADDED Requirements

### Requirement: Admin can view and manage all platform users
The system SHALL provide a new admin page at `/admin/users` that lists all registered users (both customers and suppliers). The page SHALL display a searchable, paginated table with columns: Full Name, Email, Role, Registered Date, Status (Active / Banned). Each row SHALL have an action menu with options: View Details, Reset Password, and Block/Unblock Account.

#### Scenario: Admin views the user list
- **WHEN** the admin navigates to `/admin/users`
- **THEN** a table of all platform users is displayed with name, email, role, registration date, and status

#### Scenario: Admin searches for a specific user
- **WHEN** the admin types a name or email in the search box
- **THEN** the table filters to show only users matching the search term

#### Scenario: Admin blocks a user account
- **WHEN** the admin selects "Blokir Akun" from a user's action menu and confirms
- **THEN** the user's status changes to "Banned" and they are prevented from logging in

#### Scenario: Admin resets a user's password
- **WHEN** the admin selects "Reset Password" from a user's action menu
- **THEN** a password reset email is triggered for that user via the auth system and a success toast appears

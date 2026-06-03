## ADDED Requirements

### Requirement: Admin can manually register B2B corporate accounts
The system SHALL provide a new admin page at `/admin/b2b-registrasi` that allows admin users to manually create corporate accounts (Supplier Business or Customer Business) that bypass the public registration form. The page SHALL include a form with fields: Full Name, Business Name, Email, Role (Supplier / Customer), Phone, and Business Address.

#### Scenario: Admin submits a valid B2B registration form
- **WHEN** the admin fills in all required fields and submits the form
- **THEN** a new user account is created in the system with the specified role and a success toast is shown

#### Scenario: Admin sees a validation error for incomplete form
- **WHEN** the admin submits the form with required fields missing
- **THEN** validation errors appear beneath the respective fields and submission is blocked

#### Scenario: Duplicate email shows a conflict error
- **WHEN** the admin submits a form with an email already registered in the system
- **THEN** an error message is displayed indicating the email is already in use

#### Scenario: B2B supplier account bypasses public store registration requirement
- **WHEN** a B2B supplier account is created via this admin form
- **THEN** a placeholder store profile is auto-created for the supplier account so they can begin adding products immediately

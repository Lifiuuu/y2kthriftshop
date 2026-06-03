## ADDED Requirements

### Requirement: Top Navbar renders on all customer portal pages
The customer portal layout SHALL replace the collapsible desktop sidebar with a sticky, solid Top Navbar that spans the full width. The Navbar SHALL contain: Logo (left), a full-width Search Bar (center), and an Action Cluster (Chat, Notifications, Cart with badge, Profile Dropdown) on the right.

#### Scenario: Navbar is visible on customer home page
- **WHEN** an authenticated customer navigates to `/dashboard`
- **THEN** a sticky header is rendered at the top of the viewport containing the AgriDirect logo, a search bar, and action icons — with no sidebar present

#### Scenario: Cart badge reflects cart item count
- **WHEN** the customer has items in their cart
- **THEN** the cart icon in the Navbar shows a numeric badge with the total item count (capped display at "9+")

#### Scenario: Profile dropdown acts as secondary global navigation
- **WHEN** the customer clicks the profile avatar in the Navbar
- **THEN** a dropdown appears showing the user's name, email, secondary navigation links for "Pesanan Saya" and "Lelang Saya", and a "Keluar Akun" button

#### Scenario: Mobile hamburger menu opens navigation drawer
- **WHEN** a customer on a viewport narrower than 768px taps the hamburger icon
- **THEN** a slide-in drawer opens containing all essential navigation links including "Eksplor", "Pesanan Saya", "Lelang Saya", and "Keluar Akun"

### Requirement: Customer home page layout prioritises product discovery and quick access
The customer home page (`/dashboard`) SHALL display, in order: (1) a Promo Banner section, (2) a Quick Access Cards section for primary features, (3) a horizontally scrollable Category Rail with the 6 canonical categories, (4) a Product Recommendation Grid.

#### Scenario: Quick Access cards are prominently displayed
- **WHEN** the home page loads
- **THEN** an attractive UI section containing quick access cards/icons for "Pesanan Saya" and "Papan Lelang" is rendered immediately below the Promo Banner

#### Scenario: Category rail shows exactly 6 categories
- **WHEN** the home page loads
- **THEN** the category rail displays exactly these 6 clickable pills: "Sayur & Bumbu Dapur", "Buah-buahan", "Daging & Unggas", "Ikan & Hasil Laut", "Sembako & Biji-bijian", "Olahan Pangan"

#### Scenario: Selecting a category filters the product grid
- **WHEN** the customer clicks a category pill
- **THEN** the product grid below is filtered to show only products matching that category
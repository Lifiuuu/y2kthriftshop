## ADDED Requirements

### Requirement: In-App Notification Delivery
The system SHALL deliver real-time in-app notifications to authenticated users via Supabase Realtime channel subscriptions on the `notifications` table. As a fallback, the system SHALL poll for unread notifications every 5 seconds when the Realtime subscription is unavailable. Notification badges SHALL display the count of `is_read = false` notifications.

#### Scenario: Supplier receives RFQ notification
- **WHEN** a consumer posts a new RFQ within a supplier's radius
- **THEN** the system SHALL insert a `notifications` row for each matching supplier with `type = 'new_rfq'`, `message = 'Permintaan pengadaan baru untuk [komoditas] di sekitar lokasi Anda'`, and `related_id` = the RFQ UUID; the supplier's notification badge SHALL update within 5 seconds

#### Scenario: Consumer receives bid notification
- **WHEN** a supplier submits a bid on a consumer's RFQ
- **THEN** the system SHALL insert a `notifications` row for the consumer with `type = 'new_bid'`, `message = 'Penawaran baru masuk untuk permintaan [komoditas] Anda'`, and `related_id` = the bid UUID

#### Scenario: Order status update notification
- **WHEN** an order transitions to `status = 'shipped'`
- **THEN** the system SHALL insert a `notifications` row for the consumer with `type = 'order_shipped'`, `message = 'Pesanan Anda sedang dalam perjalanan'`

#### Scenario: Bid accepted/rejected notification to supplier
- **WHEN** a consumer accepts a bid
- **THEN** the system SHALL insert a `notifications` row for the winning supplier with `type = 'bid_accepted'` and for each rejected supplier with `type = 'bid_rejected'`

### Requirement: Mark Notifications as Read
The system SHALL allow users to mark individual notifications or all notifications as read. Marking a notification as read SHALL set `notifications.is_read = true` and decrement the badge count accordingly.

#### Scenario: User opens notification panel
- **WHEN** an authenticated user clicks the notification bell icon
- **THEN** the system SHALL display a dropdown/sheet listing the 20 most recent notifications (unread first), each showing the message, timestamp, and a colored dot for unread items

#### Scenario: Mark all as read
- **WHEN** a user clicks "Tandai Semua Dibaca"
- **THEN** the system SHALL set `is_read = true` for all of that user's notifications and reset the badge count to 0

### Requirement: Notification Persistence
Notifications SHALL be persisted in the `notifications` table and SHALL NOT be deleted automatically. Users SHALL be able to scroll through their notification history on the notification panel.

#### Scenario: Notification visible after page refresh
- **WHEN** a user refreshes the page
- **THEN** previously received notifications SHALL still appear in the notification panel, preserving their `is_read` state

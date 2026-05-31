## ADDED Requirements

### Requirement: Interactive Empty State
The empty auction board state SHALL feature an interactive workspace area with a vector animation and radar scanning motion loop effect.

#### Scenario: No Active Auctions
- **WHEN** there are no active auctions available
- **THEN** the radar scanning interactive empty state is displayed to the user.

### Requirement: Dynamic Bid Structures
Active project bids SHALL display dynamic structural layouts including active countdown progress counters and instantaneous numeric price offer sliders.

#### Scenario: Active Reverse Auction
- **WHEN** a supplier views an active reverse auction
- **THEN** they can see the live countdown progress and interact with a numeric price offer slider.

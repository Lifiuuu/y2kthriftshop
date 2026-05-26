## 1. Implement Desktop Global Checkbox UI

- [x] 1.1 In `app/dashboard/keranjang/page.tsx`, navigate to the `<div className="flex-1 space-y-6">` wrapper inside the main layout.
- [x] 1.2 At the very top of that flex container (before the `Object.entries(groupedItems)` mapping), insert the global select card.
- [x] 1.3 Ensure the click handler triggers `handleToggleAll()`.
- [x] 1.4 Render the UI dynamically based on the state boolean `selectedItemIds.length === items.length && items.length > 0`.

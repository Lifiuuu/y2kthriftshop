## Context

Currently, consumers only see a placeholder success page when completing checkout. There is no list of orders or detailed tracking view. We need to implement a full-featured "Pesanan Saya" (My Orders) experience in the Next.js frontend, utilizing the existing Laravel backend API endpoints.

## Goals / Non-Goals

**Goals:**
- Provide a tabbed, filterable list of consumer orders at `/dashboard/pesanan`.
- Provide a detailed order tracking page at `/dashboard/pesanan/[id]`.
- Include an interactive Map for shipped orders (using the existing MapPicker).
- Include an Order Status stepper for visual progress.

**Non-Goals:**
- Creating new backend APIs (we will use `api.orders.list` and `api.orders.get`).
- Complex real-time WebSocket tracking (we will just render the static delivery lat/lng from the API).

## Decisions

- **Tab State Management**: Use local React state (`useState`) for the active tab to allow instant client-side filtering of the `orders` array returned from `api.orders.list()`.
- **Map Integration**: Dynamic import `MapPicker` with SSR disabled in the order details page to avoid leaflet `window` errors during Next.js hydration.
- **Order Stepper Component**: We will build a simple inline visual stepper (Pending -> Processing -> Shipped -> Completed) using Tailwind CSS and `lucide-react` icons (CheckCircle, Truck, Package) to mimic the requested Shopee-like feel.

## Risks / Trade-offs

- **Risk**: API endpoints might not return all expected nested relationships (like items or store info).
- **Mitigation**: We will write the UI to gracefully handle missing data using optional chaining (`order.items?.map...`, `order.store?.store_name`).

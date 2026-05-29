## Context

AgriDirect allows consumers to checkout items from multiple stores in a single transaction, grouping them into separate orders per store. Currently, the checkout flow ends abruptly. Consumers need a way to upload proof of payment for non-COD orders (Virtual Account / QRIS). Supplier payment details (bank info, QRIS image) are stored in the `stores` table and need to be displayed to the consumer.

## Goals / Non-Goals

**Goals:**
- Provide clear routing post-checkout based on payment method.
- Display correct supplier payment details (Bank or QRIS) dynamically based on the order's store.
- Allow consumers to upload a payment receipt and link it to the order.

**Non-Goals:**
- Implementing an automated payment gateway (e.g., Midtrans, Xendit). This is strictly manual bank transfer/QRIS verification by the supplier.
- Complex multi-store consolidated payment UI. (If a user checks out from 3 stores via non-COD, they will be redirected to the payment page for the first order, and must navigate to the others via the order history).

## Decisions

1. **Routing Logic in Checkout**
   - *Decision*: Extract the first created order's ID and use it for the redirect if the payment method is not COD.
   - *Rationale*: AgriDirect creates multiple orders if the cart contains items from multiple stores. Building a "consolidated payment" page is out of scope. Redirecting to the first order's payment page solves the immediate need, and users can pay the subsequent ones via `/dashboard/pesanan`.

2. **Fetching Store/Payment Details**
   - *Decision*: In `/dashboard/pesanan/[id]/bayar/page.tsx`, we will fetch the order by ID, then fetch the associated store using `api.stores.get(order.store_id)` or via Supabase join to get `bank_name`, `account_number`, `account_owner`, and `qris_image`.
   - *Rationale*: Supplier payment details belong to the store, not the order.

3. **Receipt Upload & Database Update**
   - *Decision*: Use the Supabase JS client in the frontend to upload the file to a storage bucket named `payment-receipts`. Once uploaded, update the `orders` table `payment_receipt_url` and set `status` to `processing`.
   - *Rationale*: Direct-to-Supabase upload avoids proxying large files through a Laravel backend API, saving bandwidth and improving speed.

## Risks / Trade-offs

- **Risk**: Users checking out from multiple stores might miss paying the second store since they are only redirected to the first store's payment page.
  - *Mitigation*: The `dashboard/pesanan` page should clearly highlight orders that are still `pending` payment.
- **Risk**: Supabase bucket `payment-receipts` may not exist or lack RLS policies.
  - *Mitigation*: The implementation task must explicitly instruct verifying/creating the bucket and its RLS policies.

## Why

The checkout flow currently creates orders successfully but lacks a clear next step for non-COD payment methods. Consumers need to know where to pay (Bank transfer or QRIS) and how to submit proof of payment so that suppliers can verify and process their orders. Without this, the ordering lifecycle halts immediately after checkout.

## What Changes

- Update `app/dashboard/checkout/page.tsx`: After successful order creation, redirect users dynamically. If COD, redirect to `/dashboard/pesanan`. If VA or QRIS, redirect to the payment gateway page for the created order (`/dashboard/pesanan/[id]/bayar`).
- Upgrade `app/dashboard/pesanan/[id]/bayar/page.tsx` to fetch the specific order and its associated store details (`bank_name`, `account_number`, `account_owner`, `qris_image`).
- Display dynamic payment UI based on the chosen payment method (Bank details for VA, QR image for QRIS).
- Implement a Payment Receipt upload form that uploads images to the Supabase `'payment-receipts'` bucket.
- Update the `orders` table to store the `payment_receipt_url` and change the order status to `processing`.

## Capabilities

### New Capabilities
- `post-checkout-payment`: Handling conditional redirects after checkout, displaying supplier bank/QRIS details, and managing payment receipt uploads to Supabase.

### Modified Capabilities
- *(none)*

## Impact

- **Modified files**: `frontend/app/dashboard/checkout/page.tsx`, `frontend/app/dashboard/pesanan/[id]/bayar/page.tsx`
- **Database (Supabase)**: `orders` table (requires an update to set `payment_receipt_url` and `status`).
- **Storage (Supabase)**: Needs interaction with the `'payment-receipts'` storage bucket to upload files and retrieve public URLs.

## 1. Prerequisites (Supabase)

- [x] 1.1 Verify the `payment-receipts` storage bucket exists in Supabase and is public.
- [x] 1.2 Verify RLS policies on the `payment-receipts` bucket allow authenticated users to INSERT (upload) files.
- [x] 1.3 Ensure the `orders` table has a `payment_receipt_url` column (type `text` or `varchar`).

## 2. Checkout Routing Update (`app/dashboard/checkout/page.tsx`)

- [x] 2.1 In `handleCheckout`, capture the responses from the `api.orders.create` calls to extract the returned order IDs.
- [x] 2.2 Add conditional routing after the orders are created successfully.
- [x] 2.3 If `paymentMethod === 'cod'`, redirect to `/dashboard/pesanan` as usual.
- [x] 2.4 If `paymentMethod === 'va'` or `paymentMethod === 'qris'`, extract the ID of the first created order and redirect to `/dashboard/pesanan/${firstOrderId}/bayar`.

## 3. Payment Page Data Fetching (`app/dashboard/pesanan/[id]/bayar/page.tsx`)

- [x] 3.1 Fetch the specific order data by `id` on mount (using `api.orders.get` or Supabase client).
- [x] 3.2 Extract the `store_id` from the order and fetch the store details using `api.stores.get(storeId)`.
- [x] 3.3 Ensure the fetched store data includes `bank_name`, `account_number`, `account_owner`, and `qris_image`.

## 4. Payment Page Dynamic UI

- [x] 4.1 When the order's `payment_method` is `'va'`, display the supplier's Bank Details (`bank_name`, `account_number`, `account_owner`) in a stylized card.
- [x] 4.2 When the order's `payment_method` is `'qris'`, display the supplier's `qris_image` in an image tag.
- [x] 4.3 Add a file input element (`<input type="file" accept="image/*" />`) for the payment receipt upload.
- [x] 4.4 Add a "Konfirmasi Pembayaran" submit button with a loading state (`isSubmitting`).
- [x] 4.5 Add an inline error text to display validation errors (e.g., missing file).

## 5. Receipt Upload & Submit Logic

- [x] 5.1 In the submit handler, validate that a file has been selected. If not, set an inline error state: "Silakan pilih file bukti pembayaran terlebih dahulu."
- [x] 5.2 Upload the selected file to the Supabase `payment-receipts` bucket using the Supabase JS client (`supabase.storage.from('payment-receipts').upload(...)`).
- [x] 5.3 Retrieve the public URL for the uploaded file using `.getPublicUrl()`.
- [x] 5.4 Update the `orders` table (via Supabase client or Laravel API) to set `payment_receipt_url` to the public URL and update `status` to `'processing'`.
- [x] 5.5 On success, display a success toast/alert notification.
- [x] 5.6 Redirect the user back to `/dashboard/pesanan`.

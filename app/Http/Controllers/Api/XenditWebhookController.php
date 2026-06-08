<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\NotificationService;
use App\Services\XenditPaymentMapper;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class XenditWebhookController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    /**
     * POST /api/webhooks/xendit
     * Receives Xendit webhook events and processes them.
     * Validates via x-callback-token header.
     */
    public function handle(Request $request): JsonResponse
    {
        // Validate Xendit Callback Token
        $token = $request->header('x-callback-token');
        if ($token !== config('xendit.webhook_token')) {
            Log::warning('XenditWebhook: Invalid callback token', [
                'received' => $token ? substr($token, 0, 10) . '...' : 'null',
                'ip'       => $request->ip(),
            ]);
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $payload = $request->json()->all();
        $event   = $payload['event'] ?? ($payload['status'] ?? null);

        Log::info('XenditWebhook received', [
            'event'           => $event,
            'invoice_id'      => $payload['id'] ?? null,
            'external_id'     => $payload['external_id'] ?? null,
            'payment_method'  => $payload['payment_method'] ?? null,
            'payment_channel' => $payload['payment_channel'] ?? null,
        ]);

        // Handle invoice.paid event (also covers 'PAID' status in direct invoice callbacks)
        if ($event === 'invoice.paid' || $payload['status'] === 'PAID') {
            return $this->handleInvoicePaid($payload);
        }

        // Acknowledge other events without processing
        return response()->json(['status' => 'acknowledged', 'event' => $event]);
    }

    /**
     * Process invoice.paid webhook event.
     * - Find order by xendit_invoice_id
     * - Idempotency check (skip if already paid)
     * - Update payment_status and order status
     * - Increment supplier escrow_balance
     */
    private function handleInvoicePaid(array $payload): JsonResponse
    {
        $xenditInvoiceId = $payload['id'] ?? null;
        $externalId      = $payload['external_id'] ?? null;

        if (!$xenditInvoiceId && !$externalId) {
            Log::error('XenditWebhook: invoice.paid missing id and external_id', $payload);
            return response()->json(['error' => 'Missing invoice identifiers'], 422);
        }

        // Find order by xendit_invoice_id or external_id pattern (ORDER-{uuid})
        $order = null;
        if ($xenditInvoiceId) {
            $order = Order::where('xendit_invoice_id', $xenditInvoiceId)->first();
        }
        if (!$order && $externalId && str_starts_with($externalId, 'ORDER-')) {
            $orderId = str_replace('ORDER-', '', $externalId);
            $order   = Order::find($orderId);
        }

        if (!$order) {
            Log::warning('XenditWebhook: Order not found for invoice', [
                'xendit_invoice_id' => $xenditInvoiceId,
                'external_id'       => $externalId,
            ]);
            // Return 200 to prevent Xendit from retrying for unknown invoices
            return response()->json(['status' => 'order_not_found']);
        }

        // Idempotency: skip if already processed
        if ($order->payment_status === 'paid') {
            Log::info('XenditWebhook: Order already paid, skipping', ['order_id' => $order->id]);
            return response()->json(['status' => 'already_processed']);
        }

        // Update order and supplier escrow balance atomically
        \Illuminate\Support\Facades\DB::transaction(function () use ($order, $payload) {
            $updates = [
                'payment_status' => 'paid',
                'status'         => 'processing',
            ];

            // Sync actual channel chosen on Xendit hosted payment page
            if ($order->payment_method !== 'cod') {
                $mapped = XenditPaymentMapper::fromInvoiceCallback(
                    $payload['payment_method'] ?? null,
                    $payload['payment_channel'] ?? null,
                );
                $updates = array_merge($updates, $mapped);
            }

            $order->update($updates);

            // ── Escrow Release Formula ────────────────────────────────────────────
            // netAmount = total_price - admin_fee - service_fee
            //           = (subtotal_items + delivery_fee + admin_fee + service_fee)
            //             - admin_fee - service_fee
            //           = subtotal_items + delivery_fee
            // Supplier receives: full product revenue + full delivery fee
            // Platform retains: admin_fee + service_fee (via xenPlatform split)
            $netAmount = $order->total_price - $order->admin_fee - $order->service_fee;
            if ($netAmount > 0) {
                $order->store()->increment('escrow_balance', $netAmount);
            }
        });

        // Notify supplier
        $this->notifications->send(
            $order->store->owner_id,
            'order_processing',
            "Pembayaran untuk pesanan #{$order->id} telah dikonfirmasi. Silakan siapkan pesanan.",
            $order->id
        );

        Log::info('XenditWebhook: invoice.paid processed successfully', [
            'order_id'                => $order->id,
            'payment_method'          => $order->payment_method,
            'xendit_payment_channel'  => $order->xendit_payment_channel,
            'net_amount'              => $order->total_price - $order->admin_fee - $order->service_fee,
        ]);

        return response()->json(['status' => 'processed']);
    }
}

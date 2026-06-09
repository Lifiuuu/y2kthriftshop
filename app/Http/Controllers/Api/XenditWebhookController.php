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
     * Handles three invoice types:
     *   - AUCTION-DP-{order_id}         → sets payment_status='dp_dibayar'
     *   - AUCTION-PELUNASAN-{order_id}  → sets payment_status='paid'
     *   - ORDER-{order_id}              → standard spot-market flow (unchanged)
     */
    private function handleInvoicePaid(array $payload): JsonResponse
    {
        $xenditInvoiceId = $payload['id'] ?? null;
        $externalId      = $payload['external_id'] ?? null;

        if (!$xenditInvoiceId && !$externalId) {
            Log::error('XenditWebhook: invoice.paid missing id and external_id', $payload);
            return response()->json(['error' => 'Missing invoice identifiers'], 422);
        }

        // ── Auction DP Invoice ────────────────────────────────────────────────
        if ($externalId && str_starts_with($externalId, 'AUCTION-DP-')) {
            return $this->handleAuctionDpPaid($payload, $externalId);
        }

        // ── Auction Pelunasan Invoice ─────────────────────────────────────────
        if ($externalId && str_starts_with($externalId, 'AUCTION-PELUNASAN-')) {
            return $this->handleAuctionPelunasanPaid($payload, $externalId);
        }

        // ── Standard Spot-Market Order Invoice ───────────────────────────────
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

    /**
     * Task 2.1–2.2: Handle AUCTION-DP-{order_id} invoice paid.
     * Sets payment_status='dp_dibayar', status='processing',
     * increments escrow_balance by 50% of total_price.
     */
    private function handleAuctionDpPaid(array $payload, string $externalId): JsonResponse
    {
        $orderId = str_replace('AUCTION-DP-', '', $externalId);
        $order   = Order::with('store')->find($orderId);

        if (!$order) {
            Log::warning('XenditWebhook: Auction order not found for DP invoice', [
                'external_id' => $externalId,
            ]);
            return response()->json(['status' => 'order_not_found']);
        }

        // Idempotency check
        if ($order->payment_status === 'dp_dibayar') {
            Log::info('XenditWebhook: Auction DP already processed, skipping', ['order_id' => $order->id]);
            return response()->json(['status' => 'already_processed']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
            $order->update([
                'payment_status' => 'dp_dibayar',
                'status'         => 'processing',
            ]);

            // Escrow: hold 50% of total_price for supplier
            $dpAmount = $order->total_price * 0.5;
            if ($dpAmount > 0) {
                $order->store()->increment('escrow_balance', $dpAmount);
            }
        });

        // Task 2.6: Notify supplier
        $this->notifications->send(
            $order->store->owner_id,
            'order_processing',
            "DP 50% untuk pesanan lelang #{$order->id} telah dikonfirmasi. Silakan siapkan pesanan.",
            $order->id
        );

        Log::info('XenditWebhook: Auction DP invoice paid', [
            'order_id'   => $order->id,
            'dp_amount'  => $order->total_price * 0.5,
        ]);

        return response()->json(['status' => 'auction_dp_processed']);
    }

    /**
     * Task 2.3–2.4: Handle AUCTION-PELUNASAN-{order_id} invoice paid.
     * Sets payment_status='paid', status='completed',
     * increments escrow_balance by remaining 50% of total_price.
     */
    private function handleAuctionPelunasanPaid(array $payload, string $externalId): JsonResponse
    {
        $orderId = str_replace('AUCTION-PELUNASAN-', '', $externalId);
        $order   = Order::with('store')->find($orderId);

        if (!$order) {
            Log::warning('XenditWebhook: Auction order not found for Pelunasan invoice', [
                'external_id' => $externalId,
            ]);
            return response()->json(['status' => 'order_not_found']);
        }

        // Idempotency check
        if ($order->payment_status === 'paid') {
            Log::info('XenditWebhook: Auction Pelunasan already processed, skipping', ['order_id' => $order->id]);
            return response()->json(['status' => 'already_processed']);
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
            $order->update([
                'payment_status' => 'paid',
                'status'         => 'completed',
            ]);

            // Escrow: release remaining 50%
            $pelunasanAmount = $order->total_price * 0.5;
            if ($pelunasanAmount > 0) {
                $order->store()->increment('escrow_balance', $pelunasanAmount);
            }
        });

        // Task 2.6: Notify supplier
        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            "Pelunasan untuk pesanan lelang #{$order->id} telah dikonfirmasi. Pesanan selesai.",
            $order->id
        );

        Log::info('XenditWebhook: Auction Pelunasan invoice paid', [
            'order_id'          => $order->id,
            'pelunasan_amount'  => $order->total_price * 0.5,
        ]);

        return response()->json(['status' => 'auction_pelunasan_processed']);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Profile;
use App\Models\Refund;
use App\Models\Store;
use App\Models\StorePenalty;
use App\Services\GeospatialService;
use App\Services\NotificationService;
use App\Services\XenditService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function __construct(
        private NotificationService $notifications,
        private XenditService $xendit,
    ) {}

    /**
     * POST /api/orders
     * Create a new Spot Market order.
     * For non-COD: creates Xendit Invoice (escrow via xenPlatform).
     * For COD: skips Xendit entirely.
     */
    public function store(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'store_id'        => 'required|uuid|exists:stores,id',
            'payment_method'  => 'required|in:va,qris,cod',
            'delivery_address'=> 'required|string',
            'items'           => 'required|array|min:1',
            'items.*.product_id' => 'required|uuid|exists:products,id',
            'items.*.quantity'   => 'required|numeric|min:0.1',
            'consumer_lat'    => 'nullable|numeric',
            'consumer_lng'    => 'nullable|numeric',
            'delivery_time'   => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store = Store::where('id', $request->store_id)->where('verified', true)->firstOrFail();

        // For non-COD: ensure the store has a Xendit Sub-Account
        $isCod = $request->payment_method === 'cod';
        if (!$isCod && !$store->xendit_sub_account_id) {
            return response()->json([
                'error' => 'Pembayaran online belum tersedia untuk toko ini. Silakan gunakan COD atau hubungi Supplier.',
                'code'  => 'XENDIT_SUB_ACCOUNT_MISSING',
            ], 503);
        }

        // Calculate geospatial delivery fee
        // Use store's per-km fee config as fallback base (0 if configured, min fee if not)
        $distanceKm  = null;
        $deliveryFee = $store->delivery_fee_per_km !== null ? 0 : (GeospatialService::MIN_DELIVERY_FEE ?? 5000);

        if ($request->consumer_lat && $request->consumer_lng && $store->location_lat && $store->location_long) {
            $distanceKm  = GeospatialService::haversineDistance(
                (float) $request->consumer_lat,
                (float) $request->consumer_lng,
                (float) $store->location_lat,
                (float) $store->location_long,
            );
            $deliveryFee = GeospatialService::deliveryFee($distanceKm, (float)$store->delivery_fee_per_km);
        }

        // Determine fees based on payment method
        $adminFee    = $isCod ? 0 : config('xendit.admin_fee', 8000);
        $serviceFee  = config('xendit.service_fee', 2000);
        $platformFee = $isCod ? 0 : config('xendit.platform_fee', 10000);

        return DB::transaction(function () use (
            $request, $profile, $store, $distanceKm, $deliveryFee,
            $isCod, $adminFee, $serviceFee, $platformFee
        ) {
            $subtotal  = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                if ($product->store_id !== $store->id) {
                    throw new \Exception("Produk {$product->name} bukan milik toko ini.");
                }

                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Stok produk {$product->name} tidak mencukupi.");
                }

                $subtotal += $product->price * $item['quantity'];

                $product->decrement('stock', $item['quantity']);
                if ($product->stock <= 0) {
                    $product->update(['is_active' => false]);
                }

                $itemsData[] = [
                    'product_id'   => $product->id,
                    'product_name' => $product->name,
                    'quantity'     => $item['quantity'],
                    'unit'         => $product->unit,
                    'unit_price'   => $product->price,
                ];
            }

            // total_price = subtotal + delivery_fee + platform_fee (non-COD)
            $totalPrice    = $subtotal + $deliveryFee + $platformFee;
            $initialStatus = $isCod ? 'processing' : 'pending';

            $order = Order::create([
                'customer_id'          => $profile->id,
                'store_id'             => $store->id,
                'source'               => 'catalog',
                'payment_method'       => $request->payment_method,
                'payment_status'       => $isCod ? 'paid' : 'unpaid',
                'delivery_barcode'     => (string) Str::uuid(),
                'status'               => $initialStatus,
                'total_price'          => $totalPrice,
                'delivery_distance_km' => $distanceKm,
                'delivery_fee'         => $deliveryFee,
                'admin_fee'            => $adminFee,
                'service_fee'          => $serviceFee,
                'delivery_address'     => $request->delivery_address,
                'delivery_time'        => $request->delivery_time,
            ]);

            foreach ($itemsData as $itemData) {
                $order->items()->create($itemData);
            }

            // For non-COD: create Xendit Invoice (escrow)
            if (!$isCod) {
                $invoiceData = [
                    'external_id'          => "ORDER-{$order->id}",
                    'amount'               => (int) $totalPrice,
                    'payer_email'          => $profile->email,
                    'description'          => "Pembayaran pesanan AgriDirect #{$order->id}",
                    'success_redirect_url' => config('app.frontend_url', config('app.url')) . "/dashboard/pesanan/{$order->id}",
                    'failure_redirect_url' => config('app.frontend_url', config('app.url')) . "/dashboard/pesanan/{$order->id}",
                ];

                $invoice = $this->xendit->createInvoice($invoiceData, $store->xendit_sub_account_id);

                if ($invoice) {
                    $order->update([
                        'payment_url'       => $invoice['invoice_url'] ?? null,
                        'xendit_invoice_id' => $invoice['id'] ?? null,
                    ]);
                } else {
                    Log::warning("Xendit invoice creation failed for order {$order->id}");
                }
            }

            // Notify supplier
            $this->notifications->send(
                $store->owner_id,
                'order_processing',
                "Pesanan baru dari {$profile->full_name} telah diterima.",
                $order->id
            );

            return response()->json(['order' => $order->load('items')], 201);
        });
    }

    /**
     * PUT /api/orders/{id}/ship
     * Supplier marks the order as shipped.
     */
    public function ship(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store   = Store::where('owner_id', $profile->id)->firstOrFail();
        $order   = Order::where('id', $id)->where('store_id', $store->id)->firstOrFail();

        if (!$order->canTransitionTo('shipped')) {
            return response()->json(['error' => 'Pesanan belum siap untuk dikirim. Status saat ini: ' . $order->status], 422);
        }

        $order->update(['status' => 'shipped']);

        $this->notifications->send(
            $order->customer_id,
            'order_shipped',
            "Pesanan Anda sedang dalam perjalanan.",
            $order->id
        );

        return response()->json(['order' => $order]);
    }

    /**
     * POST /api/orders/scan-barcode
     * Consumer scans Delivery Barcode to confirm receipt.
     * On success: releases escrow funds to supplier.
     */
    public function scanBarcode(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'barcode' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $order = Order::where('delivery_barcode', $request->barcode)->first();

        if (!$order) {
            return response()->json([
                'error' => 'Barcode tidak dikenali. Pastikan kurir menunjukkan Barcode yang benar.',
                'code'  => 'BARCODE_NOT_FOUND',
            ], 404);
        }

        if ($order->customer_id !== $profile->id) {
            return response()->json([
                'error' => 'Barcode ini bukan milik pesanan Anda.',
                'code'  => 'BARCODE_WRONG_OWNER',
            ], 403);
        }

        if ($order->status === 'completed') {
            return response()->json([
                'error' => 'Barcode ini sudah digunakan sebelumnya.',
                'code'  => 'BARCODE_ALREADY_USED',
            ], 409);
        }

        if ($order->status !== 'shipped') {
            return response()->json([
                'error' => 'Pesanan belum dalam status pengiriman.',
                'code'  => 'BARCODE_WRONG_STATUS',
            ], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update([
                'status'         => 'completed',
                'payment_status' => 'paid',
            ]);

            // Release escrow: move escrow_balance → active_balance
            $netAmount = $order->total_price - $order->admin_fee - $order->service_fee;
            if ($netAmount > 0 && $order->payment_method !== 'cod') {
                $order->store()->decrement('escrow_balance', $netAmount);
                $order->store()->increment('active_balance', $netAmount);
            }
        });

        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            "Pesanan telah dikonfirmasi diterima. Dana Rp" . number_format($order->total_price - $order->admin_fee - $order->service_fee, 0, ',', '.') . " telah dipindahkan ke Saldo Aktif.",
            $order->id
        );

        return response()->json([
            'message' => 'Barang berhasil dikonfirmasi diterima.',
            'order'   => $order->fresh(),
        ]);
    }

    /**
     * POST /api/orders/{id}/release-funds
     * Customer confirms order received — releases escrow to supplier active balance.
     */
    public function releaseFunds(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $order = Order::where('id', $id)
            ->where('customer_id', $profile->id)
            ->firstOrFail();

        if ($order->payment_method === 'cod') {
            return response()->json(['error' => 'Pesanan COD tidak menggunakan escrow.'], 422);
        }

        if ($order->status !== 'shipped') {
            return response()->json(['error' => 'Pesanan belum dalam status shipped.'], 422);
        }

        if ($order->payment_status !== 'paid') {
            return response()->json(['error' => 'Pembayaran belum dikonfirmasi.'], 422);
        }

        DB::transaction(function () use ($order) {
            $order->update(['status' => 'completed', 'payment_status' => 'paid']);

            $netAmount = $order->total_price - $order->admin_fee - $order->service_fee;
            if ($netAmount > 0) {
                $order->store()->decrement('escrow_balance', $netAmount);
                $order->store()->increment('active_balance', $netAmount);
            }
        });

        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            "Pembeli telah mengkonfirmasi penerimaan pesanan. Dana telah dipindahkan ke Saldo Aktif Anda.",
            $order->id
        );

        return response()->json([
            'message' => 'Pesanan diterima. Dana berhasil dicairkan ke saldo aktif Supplier.',
            'order'   => $order->fresh(),
        ]);
    }

    /**
     * POST /api/orders/{id}/complaint
     * Customer files a complaint and requests a refund.
     */
    public function complaint(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'reason'         => 'required|string|max:1000',
            'bank_code'      => 'required|string|max:50',
            'account_number' => 'required|string|max:50',
            'account_name'   => 'nullable|string|max:100',
            'evidence_url'   => 'nullable|url|max:2000',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $order = Order::where('id', $id)
            ->where('customer_id', $profile->id)
            ->firstOrFail();

        if ($order->payment_method === 'cod') {
            return response()->json(['error' => 'Komplain tidak tersedia untuk pesanan COD.'], 422);
        }

        if (!in_array($order->status, ['shipped', 'completed'])) {
            return response()->json(['error' => 'Komplain hanya bisa diajukan pada pesanan yang sudah shipped atau completed.'], 422);
        }

        // Prevent duplicate complaint
        if ($order->refund()->exists()) {
            return response()->json(['error' => 'Komplain sudah pernah diajukan untuk pesanan ini.'], 409);
        }

        // Refund amount = total_price minus delivery_fee (buyer gets product cost back)
        $refundAmount = $order->total_price - $order->delivery_fee - $order->admin_fee - $order->service_fee;

        DB::transaction(function () use ($order, $request, $refundAmount) {
            Refund::create([
                'order_id'       => $order->id,
                'reason'         => $request->reason,
                'evidence_url'   => $request->evidence_url,
                'bank_code'      => strtoupper($request->bank_code),
                'account_number' => $request->account_number,
                'account_name'   => $request->account_name,
                'amount'         => $refundAmount,
                'status'         => 'pending',
            ]);

            $order->update(['status' => 'komplain']);
        });

        // Notify all admins — get one admin profile
        $admin = Profile::where('role', 'admin')->first();
        if ($admin) {
            $this->notifications->send(
                $admin->id,
                'order_completed',
                "Komplain baru dari customer untuk pesanan #{$order->id}. Mohon ditinjau.",
                $order->id
            );
        }

        return response()->json([
            'message' => 'Komplain berhasil diajukan. Admin akan meninjau dalam 1-3 hari kerja.',
            'order'   => $order->fresh()->load('refund'),
        ]);
    }

    /**
     * POST /api/admin/orders/{id}/refund  (called via AdminController proxy or directly)
     * Admin approves refund: disburse to customer + deduct supplier penalty.
     */
    public function processRefund(Request $request, string $id): JsonResponse
    {
        $order = Order::with(['refund', 'store', 'customer'])->findOrFail($id);

        if ($order->status !== 'komplain') {
            return response()->json(['error' => 'Order tidak dalam status komplain.'], 422);
        }

        $refund = $order->refund;
        if (!$refund || $refund->status !== 'pending') {
            return response()->json(['error' => 'Tidak ada komplain pending untuk pesanan ini.'], 422);
        }

        // Call Xendit Disbursement API
        $disbursement = $this->xendit->createDisbursement([
            'external_id'         => "REFUND-{$refund->id}",
            'idempotency_key'     => "REFUND-{$refund->id}",
            'bank_code'           => $refund->bank_code,
            'account_holder_name' => $refund->account_name ?? 'Customer',
            'account_number'      => $refund->account_number,
            'description'         => "Refund pesanan AgriDirect #{$order->id}",
            'amount'              => (int) $refund->amount,
            'email_to'            => $order->customer->email ? [$order->customer->email] : [],
        ]);

        if (!$disbursement) {
            $refund->update(['status' => 'failed', 'failure_reason' => 'Xendit disbursement gagal. Periksa log untuk detail.']);
            return response()->json(['error' => 'Disbursement ke Xendit gagal. Silakan coba lagi atau periksa log.'], 502);
        }

        $penaltyAmount = config('xendit.penalty_amount', 15000);

        DB::transaction(function () use ($order, $refund, $penaltyAmount) {
            $refund->update(['status' => 'approved']);
            $order->update(['status' => 'refunded']);

            // Deduct penalty from supplier active_balance
            $order->store()->decrement('active_balance', $penaltyAmount);

            // Log the penalty
            StorePenalty::create([
                'store_id'       => $order->store_id,
                'order_id'       => $order->id,
                'penalty_amount' => $penaltyAmount,
                'reason'         => 'Denda refund: komplain customer disetujui Admin',
            ]);
        });

        // Notify customer
        $this->notifications->send(
            $order->customer_id,
            'order_completed',
            "Refund untuk pesanan #{$order->id} sedang diproses. Dana akan masuk ke rekening Anda dalam 1-3 hari kerja.",
            $order->id
        );

        // Notify supplier
        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            "Refund untuk pesanan #{$order->id} disetujui. Denda sebesar Rp" . number_format($penaltyAmount, 0, ',', '.') . " telah dipotong dari Saldo Aktif Anda.",
            $order->id
        );

        return response()->json([
            'message' => "Refund berhasil diproses. Dana Rp" . number_format($refund->amount, 0, ',', '.') . " sedang dikirim ke Customer.",
            'order'   => $order->fresh()->load('refund'),
        ]);
    }

    /**
     * PUT /api/orders/{id}/cancel
     * Customer cancels an order.
     */
    public function cancel(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $order = Order::where('id', $id)
            ->where('customer_id', $profile->id)
            ->firstOrFail();

        if ($order->payment_status === 'paid' || !$order->canTransitionTo('cancelled')) {
            return response()->json(['error' => 'Pesanan tidak dapat dibatalkan pada tahap ini.'], 422);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                $product = Product::lockForUpdate()->find($item->product_id);
                if ($product) {
                    $product->increment('stock', $item->quantity);
                    if ($product->stock > 0 && !$product->is_active) {
                        $product->update(['is_active' => true]);
                    }
                }
            }

            $order->update(['status' => 'cancelled']);
        });

        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            "Pesanan #{$order->id} telah dibatalkan oleh pembeli.",
            $order->id
        );

        return response()->json(['order' => $order]);
    }

    /**
     * GET /api/orders
     * Customer's order history (with optional source filter).
     */
    public function index(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $source  = $request->input('source');

        $query = Order::where('customer_id', $profile->id)
            ->with(['items.product', 'store'])
            ->orderBy('created_at', 'desc');

        if ($source) {
            $query->where('source', $source);
        }

        return response()->json($query->paginate(20));
    }

    /**
     * GET /api/supplier/orders
     * Supplier's order list, filtered by status.
     */
    public function supplierIndex(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store   = Store::where('owner_id', $profile->id)->firstOrFail();
        $status  = $request->input('status');

        $query = Order::where('store_id', $store->id)
            ->with(['items.product', 'customer'])
            ->orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        return response()->json($query->paginate(20));
    }

    /**
     * GET /api/orders/{id}
     * Order detail for the owner (customer or supplier).
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store   = Store::where('owner_id', $profile->id)->first();

        $order = Order::where('id', $id)
            ->where(function ($q) use ($profile, $store) {
                $q->where('customer_id', $profile->id);
                if ($store) {
                    $q->orWhere('store_id', $store->id);
                }
            })
            ->with(['items', 'store', 'customer', 'refund'])
            ->firstOrFail();

        return response()->json(['order' => $order]);
    }
}

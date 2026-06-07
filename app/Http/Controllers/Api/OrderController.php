<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Store;
use App\Services\GeospatialService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    /**
     * POST /api/orders
     * Create a new Spot Market order.
     */
    public function store(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'store_id'       => 'required|uuid|exists:stores,id',
            'payment_method' => 'required|in:va,qris,cod',
            'delivery_address'=> 'required|string',
            'items'          => 'required|array|min:1',
            'items.*.product_id' => 'required|uuid|exists:products,id',
            'items.*.quantity'   => 'required|numeric|min:0.1',
            'consumer_lat'   => 'nullable|numeric',
            'consumer_lng'   => 'nullable|numeric',
            'delivery_time'  => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store = Store::where('id', $request->store_id)->where('verified', true)->firstOrFail();

        // Calculate geospatial delivery fee
        $distanceKm = null;
        $deliveryFee = $store->delivery_fee_per_km !== null ? 0 : (GeospatialService::MIN_DELIVERY_FEE ?? 5000);

        if ($request->consumer_lat && $request->consumer_lng && $store->location_lat && $store->location_long) {
            $distanceKm = GeospatialService::haversineDistance(
                (float) $request->consumer_lat,
                (float) $request->consumer_lng,
                (float) $store->location_lat,
                (float) $store->location_long,
            );
            $deliveryFee = GeospatialService::deliveryFee($distanceKm, (float)$store->delivery_fee_per_km);
        }

        return DB::transaction(function () use ($request, $profile, $store, $distanceKm, $deliveryFee) {
            $totalPrice = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                if ($product->store_id !== $store->id) {
                    throw new \Exception("Produk {$product->name} bukan milik toko ini.");
                }

                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Stok produk {$product->name} tidak mencukupi.");
                }

                $subtotal = $product->price * $item['quantity'];
                $totalPrice += $subtotal;

                // Decrement stock atomically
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

            $totalPrice += $deliveryFee;

            // Determine initial status based on payment method
            $initialStatus = $request->payment_method === 'cod' ? 'processing' : 'pending';

            $order = Order::create([
                'customer_id'          => $profile->id,
                'store_id'             => $store->id,
                'source'               => 'catalog',
                'payment_method'       => $request->payment_method,
                'payment_status'       => 'unpaid',
                'delivery_barcode'     => (string) Str::uuid(),
                'status'               => $initialStatus,
                'total_price'          => $totalPrice,
                'delivery_distance_km' => $distanceKm,
                'delivery_fee'         => $deliveryFee,
                'delivery_address'     => $request->delivery_address,
                'delivery_time'        => $request->delivery_time,
            ]);

            foreach ($itemsData as $itemData) {
                $order->items()->create($itemData);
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
     * PUT /api/orders/{id}/receipt
     * Save the uploaded payment receipt URL.
     */
    public function uploadReceipt(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $order = Order::where('id', $id)
            ->where('customer_id', $profile->id)
            ->firstOrFail();

        $validator = Validator::make($request->all(), [
            'payment_receipt_url' => 'required|url',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $order->update([
            'payment_receipt_url' => $request->payment_receipt_url,
        ]);

        $this->notifications->send(
            $order->store->owner_id,
            'payment_uploaded',
            "Pembeli telah mengunggah bukti pembayaran untuk pesanan #{$order->id}. Silakan periksa dan konfirmasi pembayaran.",
            $order->id
        );

        return response()->json(['order' => $order]);
    }

    /**
     * POST /api/orders/{id}/confirm-payment
     * Simulated VA/QRIS payment confirmation (MVP demo).
     */
    public function confirmPayment(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $order = Order::where('id', $id)
            ->where('customer_id', $profile->id)
            ->where('payment_method', '!=', 'cod')
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json(['error' => 'Pembayaran sudah dikonfirmasi sebelumnya.'], 409);
        }

        if (!$order->canTransitionTo('processing')) {
            return response()->json(['error' => 'Status pesanan tidak valid untuk konfirmasi pembayaran.'], 422);
        }

        $order->update([
            'payment_status' => 'paid',
            'status'         => 'processing',
        ]);

        $this->notifications->send(
            $order->store->owner_id,
            'order_processing',
            "Pembayaran dikonfirmasi untuk pesanan #{$order->id}. Silakan siapkan barang.",
            $order->id
        );

        return response()->json(['order' => $order]);
    }

    /**
     * POST /api/supplier/orders/{id}/confirm-payment
     * Supplier manually confirms the payment after checking the uploaded receipt.
     */
    public function supplierConfirmPayment(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $order = Order::where('id', $id)
            ->where('store_id', $store->id)
            ->where('payment_method', '!=', 'cod')
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json(['error' => 'Pembayaran sudah dikonfirmasi sebelumnya.'], 409);
        }

        if (!$order->payment_receipt_url) {
            return response()->json(['error' => 'Pembeli belum mengunggah bukti pembayaran.'], 422);
        }

        if (!$order->canTransitionTo('processing')) {
            return response()->json(['error' => 'Status pesanan tidak valid untuk konfirmasi pembayaran.'], 422);
        }

        $order->update([
            'payment_status' => 'paid',
            'status'         => 'processing',
        ]);

        $this->notifications->send(
            $order->customer_id,
            'order_processing',
            "Pembayaran pesanan #{$order->id} telah dikonfirmasi oleh penjual. Pesanan Anda sedang diproses.",
            $order->id
        );

        return response()->json(['order' => $order]);
    }

    /**
     * PUT /api/orders/{id}/ship
     * Supplier marks the order as shipped.
     */
    public function ship(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $order = Order::where('id', $id)->where('store_id', $store->id)->firstOrFail();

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
     * Validates: UUID exists, status = shipped, ownership, one-time use.
     * On success: releases funds to supplier.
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

        // Atomically complete the order and release funds
        DB::transaction(function () use ($order) {
            $order->update([
                'status'         => 'completed',
                'payment_status' => 'paid', // marks COD as settled too
            ]);

            // No platform wallet increment needed anymore.
        });

        $message = $order->payment_method === 'cod' 
            ? "Pesanan telah dikonfirmasi diterima oleh konsumen. Pembayaran tunai (COD) telah diselesaikan." 
            : "Pesanan telah dikonfirmasi diterima oleh konsumen. Transaksi selesai.";

        $this->notifications->send(
            $order->store->owner_id,
            'order_completed',
            $message,
            $order->id
        );

        return response()->json([
            'message' => 'Barang berhasil dikonfirmasi diterima.',
            'order'   => $order->fresh(),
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
            // Restore stock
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
        $source  = $request->input('source'); // 'catalog' or 'bidding'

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
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $status = $request->input('status');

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
        $store = Store::where('owner_id', $profile->id)->first();

        $order = Order::where('id', $id)
            ->where(function ($q) use ($profile, $store) {
                $q->where('customer_id', $profile->id);
                if ($store) {
                    $q->orWhere('store_id', $store->id);
                }
            })
            ->with(['items', 'store', 'customer'])
            ->firstOrFail();

        return response()->json(['order' => $order]);
    }
}

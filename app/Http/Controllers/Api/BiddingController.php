<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgriRequest;
use App\Models\Bid;
use App\Models\Order;
use App\Models\Store;
use App\Services\GeospatialService;
use App\Services\NotificationService;
use App\Services\XenditService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BiddingController extends Controller
{
    public function __construct(
        private NotificationService $notifications,
        private XenditService $xendit,
    ) {}

    /**
     * POST /api/requests
     * Consumer posts a new RFQ.
     */
    public function storeRequest(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'item_name'    => 'required|string|max:255',
            'category'     => 'required|exists:categories,slug',
            'volume'       => 'required|integer|min:1',
            'budget_limit' => 'required|numeric|min:0.01',
            'deadline'     => 'required|date|after:today',
            'notes'        => 'nullable|string',
            'location_lat' => 'nullable|numeric|between:-90,90',
            'location_lng' => 'nullable|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $rfq = AgriRequest::create([
            'customer_id'  => $profile->id,
            'item_name'    => $request->item_name,
            'category'     => $request->category,
            'volume'       => $request->volume,
            'budget_limit' => $request->budget_limit,
            'deadline'     => $request->deadline,
            'notes'        => $request->notes,
            'status'       => 'open',
            'location_lat' => $request->location_lat,
            'location_long'=> $request->location_lng,
        ]);

        // Notify all relevant verified suppliers within radius (50 km default)
        $this->notifyNearbySuppliers($rfq, $profile->full_name);

        return response()->json(['request' => $rfq], 201);
    }

    /**
     * GET /api/requests
     * Consumer's own RFQ list.
     */
    public function myRequests(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $requests = AgriRequest::where('customer_id', $profile->id)
            ->with(['bids' => function ($query) {
                $query->where('status', 'accepted')->with('store');
            }])
            ->withCount('bids')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($requests);
    }

    /**
     * GET /api/supplier/requests
     * Supplier's RFQ board — nearby open requests sorted by distance.
     */
    public function supplierBoard(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->where('verified', true)->firstOrFail();

        if (!$store->location_lat || !$store->location_long) {
            return response()->json(['error' => 'Koordinat toko belum dikonfigurasi.'], 422);
        }

        $radius = (float) $request->input('radius', 50);
        $lat = (float) $store->location_lat;
        $lng = (float) $store->location_long;

        $bbox = GeospatialService::boundingBox($lat, $lng, $radius);
        $haversine = GeospatialService::haversineSql($lat, $lng, 'r.location_lat', 'r.location_long');

        $requests = DB::table('requests AS r')
            ->join('profiles AS p', 'r.customer_id', '=', 'p.id')
            ->leftJoin('bids AS b', function ($join) use ($store) {
                $join->on('b.request_id', '=', 'r.id')
                     ->where('b.store_id', '=', $store->id);
            })
            ->select(
                'r.*',
                'p.full_name AS customer_name',
                DB::raw("{$haversine} AS distance_km"),
                'b.id AS my_bid_id',
                'b.bid_price AS my_bid_price',
                'b.status AS my_bid_status',
            )
            ->where('r.status', 'open')
            ->where('r.deadline', '>=', now()->toDateString())
            ->whereBetween('r.location_lat', [$bbox['lat_min'], $bbox['lat_max']])
            ->whereBetween('r.location_long', [$bbox['lon_min'], $bbox['lon_max']])
            ->whereRaw("({$haversine}) <= ?", [$radius])
            ->orderBy(DB::raw($haversine))
            ->orderBy('r.deadline')
            ->paginate(20);

        return response()->json($requests);
    }

    /**
     * POST /api/bids
     * Supplier submits or updates a bid on an RFQ (upsert).
     */
    public function submitBid(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->where('verified', true)->firstOrFail();

        $validator = Validator::make($request->all(), [
            'request_id' => 'required|uuid|exists:requests,id',
            'bid_price'  => 'required|numeric|min:0.01',
            'notes'      => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $rfq = AgriRequest::findOrFail($request->request_id);

        if ($rfq->status !== 'open') {
            return response()->json(['error' => 'Permintaan pengadaan ini sudah ditutup.'], 409);
        }

        // Block supplier from bidding on own RFQ
        if ($rfq->customer_id === $profile->id) {
            return response()->json(['error' => 'Anda tidak dapat menawar permintaan Anda sendiri.'], 403);
        }

        // Validate bid price <= budget cap
        if ($request->bid_price > $rfq->budget_limit) {
            return response()->json([
                'error' => 'Harga penawaran melebihi batas anggaran konsumen.',
            ], 422);
        }

        // Upsert: one bid per store per RFQ
        $bid = Bid::updateOrCreate(
            ['request_id' => $rfq->id, 'store_id' => $store->id],
            ['bid_price'  => $request->bid_price, 'notes' => $request->notes, 'status' => 'pending']
        );

        // Notify consumer
        $this->notifications->send(
            $rfq->customer_id,
            'new_bid',
            "Penawaran baru masuk untuk permintaan {$rfq->item_name} Anda dari toko {$store->store_name}.",
            $bid->id
        );

        return response()->json(['bid' => $bid], 201);
    }

    /**
     * GET /api/requests/{id}/bids
     * Consumer views all bids on their RFQ with distance info.
     */
    public function listBids(Request $request, string $requestId): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $rfq = AgriRequest::where('id', $requestId)->where('customer_id', $profile->id)->firstOrFail();

        $bids = Bid::where('request_id', $rfq->id)
            ->where('status', 'pending')
            ->with('store')
            ->orderBy('bid_price')
            ->get()
            ->map(function ($bid) use ($rfq) {
                $distance = null;
                if ($rfq->location_lat && $rfq->location_long && $bid->store->location_lat && $bid->store->location_long) {
                    $distance = GeospatialService::haversineDistance(
                        (float) $rfq->location_lat, (float) $rfq->location_long,
                        (float) $bid->store->location_lat, (float) $bid->store->location_long,
                    );
                }
                return [
                    'id'           => $bid->id,
                    'store_name'   => $bid->store->store_name,
                    'bid_price'    => $bid->bid_price,
                    'total_cost'   => $bid->bid_price * $rfq->volume,
                    'distance_km'  => $distance ? round($distance, 1) : null,
                    'notes'        => $bid->notes,
                    'store_id'     => $bid->store_id,
                    'bank_name'    => $bid->store->bank_name,
                    'account_number'=> $bid->store->account_number,
                    'account_owner' => $bid->store->account_owner,
                    'payment_status'=> $bid->payment_status,
                    'delivery_fee_per_km' => $bid->store->delivery_fee_per_km,
                ];
            });

        return response()->json(['request' => $rfq, 'bids' => $bids]);
    }

    /**
     * PUT /api/requests/{id}/accept-bid
     * Consumer accepts a bid: creates an auction order, generates Xendit DP invoice, and closes the RFQ.
     */
    public function acceptBid(Request $request, string $requestId): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'bid_id'          => 'required|uuid|exists:bids,id',
            'delivery_address'=> 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $rfq = AgriRequest::where('id', $requestId)->where('customer_id', $profile->id)->firstOrFail();

        if ($rfq->status !== 'open') {
            return response()->json(['error' => 'Permintaan ini sudah ditutup.'], 409);
        }

        $acceptedBid = Bid::where('id', $request->bid_id)->where('request_id', $rfq->id)->firstOrFail();
        $store = $acceptedBid->store;

        // Task 1.2: Guard — supplier must have a Xendit sub-account for online payment
        if (!$store->xendit_sub_account_id) {
            return response()->json([
                'error' => 'Pembayaran online belum tersedia untuk toko ini. Silakan hubungi Supplier.',
                'code'  => 'XENDIT_SUB_ACCOUNT_MISSING',
            ], 503);
        }

        $order = DB::transaction(function () use ($rfq, $acceptedBid, $request, $profile, $store) {
            // Accept chosen bid
            $acceptedBid->update(['status' => 'accepted']);

            // Reject all other pending bids and notify their suppliers
            $rejectedBids = Bid::where('request_id', $rfq->id)
                ->where('id', '!=', $acceptedBid->id)
                ->where('status', 'pending')
                ->get();

            foreach ($rejectedBids as $bid) {
                $bid->update(['status' => 'rejected']);
                $this->notifications->send(
                    $bid->store->owner_id,
                    'bid_rejected',
                    "Penawaran Anda untuk {$rfq->item_name} tidak terpilih.",
                    $bid->id
                );
            }

            // Close the RFQ
            $rfq->update(['status' => 'closed']);

            // Calculate delivery fee
            $distanceKm  = null;
            $deliveryFee = 5000;
            if ($rfq->location_lat && $rfq->location_long && $store->location_lat && $store->location_long) {
                $distanceKm  = GeospatialService::haversineDistance(
                    (float)$rfq->location_lat, (float)$rfq->location_long,
                    (float)$store->location_lat, (float)$store->location_long,
                );
                $deliveryFee = GeospatialService::deliveryFee($distanceKm, (float)$store->delivery_fee_per_km);
            }

            $commodityPrice = $acceptedBid->bid_price * $rfq->volume;
            $adminFee = config('xendit.admin_fee', 4000);
            $serviceFee = config('xendit.service_fee', 2000);
            $totalPrice = $commodityPrice + $deliveryFee + $adminFee + $serviceFee;

            // Task 1.3: Create auction order with unpaid status for 100% payment
            $order = Order::create([
                'customer_id'          => $profile->id,
                'store_id'             => $store->id,
                'bid_id'               => $acceptedBid->id,
                'source'               => 'bidding',
                'is_from_auction'      => true,
                'payment_method'       => 'va',
                'payment_status'       => 'unpaid',
                'delivery_barcode'     => (string) Str::uuid(),
                'status'               => 'pending',
                'total_price'          => $totalPrice,
                'delivery_distance_km' => $distanceKm,
                'delivery_fee'         => $deliveryFee,
                'admin_fee'            => $adminFee,
                'service_fee'          => $serviceFee,
                'delivery_address'     => $request->delivery_address,
            ]);

            // Task 1.8: Notify accepted supplier
            $this->notifications->send(
                $store->owner_id,
                'bid_accepted',
                "Penawaran Anda untuk {$rfq->item_name} diterima! Pesanan baru telah dibuat.",
                $acceptedBid->id
            );

            return $order;
        });

        // Tasks 1.5–1.6: Generate Xendit Invoice (100%) OUTSIDE transaction
        $invoiceData = [
            'external_id'          => "AUCTION-{$order->id}",
            'amount'               => (int) $order->total_price,
            'payer_email'          => $profile->email,
            'description'          => "Pembayaran Lelang AgriDirect - {$rfq->item_name}",
            'success_redirect_url' => config('app.frontend_url', config('app.url')) . "/dashboard/pesanan",
            'failure_redirect_url' => config('app.frontend_url', config('app.url')) . "/dashboard/pesanan",
            'fees' => [
                [
                    'type'  => 'AGRIDIRECT_FEE',
                    'value' => (int) $order->service_fee,
                ],
            ],
        ];

        $invoice = $this->xendit->createInvoice($invoiceData, $store->xendit_sub_account_id);

        if ($invoice) {
            $order->update([
                'payment_url'       => $invoice['invoice_url'] ?? null,
                'xendit_invoice_id' => $invoice['id'] ?? null,
            ]);
        } else {
            Log::warning("Xendit invoice creation failed for auction order {$order->id}");
        }

        // Return fresh order so payment_url is included
        return response()->json(['order' => $order->fresh()], 201);
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    private function notifyNearbySuppliers(AgriRequest $rfq, string $customerName): void
    {
        if (!$rfq->location_lat || !$rfq->location_long) return;

        $radius = 50;
        $bbox = GeospatialService::boundingBox((float)$rfq->location_lat, (float)$rfq->location_long, $radius);

        $supplierIds = Store::where('verified', true)
            ->whereBetween('location_lat', [$bbox['lat_min'], $bbox['lat_max']])
            ->whereBetween('location_long', [$bbox['lon_min'], $bbox['lon_max']])
            ->pluck('owner_id')
            ->toArray();

        if (empty($supplierIds)) return;

        $this->notifications->sendToMany(
            $supplierIds,
            'new_rfq',
            "Permintaan pengadaan baru untuk {$rfq->item_name} ({$rfq->volume} kg) di sekitar lokasi Anda dari {$customerName}.",
            $rfq->id
        );
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Models\Withdrawal;
use App\Services\NotificationService;
use App\Services\XenditService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class StoreController extends Controller
{
    public function __construct(
        private NotificationService $notifications,
        private XenditService $xendit
    ) {}

    private function normalizeDeliveryTimeSlots(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_filter(array_map('strval', $value), fn ($slot) => trim($slot) !== '' && trim($slot) !== ' - '));
        }

        if (is_string($value)) {
            $text = trim($value);
            if ($text === '') {
                return [];
            }

            $decoded = json_decode($text, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return $this->normalizeDeliveryTimeSlots($decoded);
            }

            return array_values(array_filter(array_map('trim', preg_split('/[,;]+/', $text) ?: [])));
        }

        return [];
    }

    /**
     * POST /api/stores
     * Create a supplier's store (one per supplier, verified = false by default).
     */
    public function store(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $payload = $request->all();
        $payload['delivery_time_slots'] = $this->normalizeDeliveryTimeSlots($request->input('delivery_time_slots'));

        // Block duplicate store creation
        if (Store::where('owner_id', $profile->id)->exists()) {
            return response()->json(['error' => 'Anda sudah memiliki toko. Gunakan endpoint UPDATE untuk memperbarui data toko.'], 409);
        }

        $validator = Validator::make($payload, [
            'store_name'   => 'required|string|max:255',
            'description'  => 'nullable|string',
            'address'      => 'required|string',
            'location_lat' => 'required|numeric|between:-90,90',
            'location_long'=> 'required|numeric|between:-180,180',
            'proof_of_land_image' => 'nullable|string',
            'bank_name' => 'nullable|string|max:255',
            'account_number' => 'nullable|string|max:100',
            'account_owner' => 'nullable|string|max:255',
            'delivery_fee_per_km' => 'nullable|numeric|min:0',
            'delivery_time_slots' => 'nullable|array',
            'delivery_time_slots.*' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store = Store::create([
            'owner_id'      => $profile->id,
            'store_name'    => $payload['store_name'],
            'description'   => $payload['description'] ?? null,
            'address'       => $payload['address'],
            'location_lat'  => $payload['location_lat'],
            'location_long' => $payload['location_long'],
            'verified'      => false,
            'proof_of_land_image' => $payload['proof_of_land_image'] ?? null,
            'bank_name' => $payload['bank_name'] ?? null,
            'account_number' => $payload['account_number'] ?? null,
            'account_owner' => $payload['account_owner'] ?? null,
            'delivery_fee_per_km' => $payload['delivery_fee_per_km'] ?? 0,
            'delivery_time_slots' => $payload['delivery_time_slots'] ?? [],
        ]);

        return response()->json(['store' => $store], 201);
    }

    /**
     * PUT /api/stores/{id}
     * Update an existing store. Only the owner can update.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('id', $id)->where('owner_id', $profile->id)->firstOrFail();
        $payload = $request->all();
        $payload['delivery_time_slots'] = $this->normalizeDeliveryTimeSlots($request->input('delivery_time_slots'));

        $validator = Validator::make($payload, [
            'store_name'   => 'sometimes|required|string|max:255',
            'description'  => 'nullable|string',
            'address'      => 'sometimes|required|string',
            'location_lat' => 'sometimes|required|numeric|between:-90,90',
            'location_long'=> 'sometimes|required|numeric|between:-180,180',
            'proof_of_land_image' => 'nullable|string',
            'bank_name' => 'nullable|string|max:255',
            'account_number' => 'nullable|string|max:100',
            'account_owner' => 'nullable|string|max:255',
            'delivery_fee_per_km' => 'nullable|numeric|min:0',
            'delivery_time_slots' => 'nullable|array',
            'delivery_time_slots.*' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store->update(array_intersect_key($payload, array_flip([
            'store_name',
            'description',
            'address',
            'location_lat',
            'location_long',
            'proof_of_land_image',
            'bank_name',
            'account_number',
            'account_owner',
            'delivery_fee_per_km',
            'delivery_time_slots',
        ])));

        return response()->json(['store' => $store]);
    }

    /**
     * GET /api/stores/my
     * Get the authenticated supplier's store.
     */
    public function my(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->first();

        if (!$store) {
            return response()->json(['store' => null], 200);
        }

        return response()->json(['store' => $store]);
    }

    /**
     * GET /api/stores/{id}
     * Public store details.
     */
    public function show(string $id): JsonResponse
    {
        $store = Store::where('id', $id)->where('verified', true)->firstOrFail();
        return response()->json(['store' => $store->load('owner')]);
    }

    /**
     * GET /api/stores/{id}/products
     * Public listing of a store's active products (etalase).
     */
    public function storeProducts(string $id): JsonResponse
    {
        $store = Store::where('id', $id)->where('verified', true)->firstOrFail();

        $products = \App\Models\Product::where('store_id', $store->id)
            ->where('is_active', true)
            ->where('stock', '>', 0)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['store' => $store, 'products' => $products]);
    }

    /**
     * POST /api/stores/withdraw
     * Supplier withdraws active balance to their bank account.
     */
    public function withdraw(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->firstOrFail();

        $validator = Validator::make($request->all(), [
            'amount' => "required|numeric|min:10000|max:{$store->active_balance}",
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        if (!$store->bank_name || !$store->account_number || !$store->account_owner) {
            return response()->json(['error' => 'Data rekening belum lengkap.'], 422);
        }

        if (!$store->xendit_sub_account_id) {
            return response()->json(['error' => 'Toko belum terhubung dengan Xendit.'], 422);
        }

        // Limit 1 per day
        $todayWithdrawal = Withdrawal::where('store_id', $store->id)
            ->whereDate('created_at', today())
            ->first();
        if ($todayWithdrawal) {
            return response()->json(['error' => 'Anda hanya bisa melakukan penarikan saldo 1 kali dalam sehari.'], 422);
        }

        $amount = $request->amount;

        $withdrawal = null;
        DB::transaction(function () use ($store, $amount, &$withdrawal) {
            $store->decrement('active_balance', $amount);
            $withdrawal = Withdrawal::create([
                'store_id'       => $store->id,
                'amount'         => $amount,
                'bank_code'      => $store->bank_name,
                'account_number' => $store->account_number,
                'account_owner'  => $store->account_owner,
                'status'         => 'pending',
            ]);
        });

        // Call Xendit
        $disbursement = $this->xendit->createDisbursement([
            'external_id'         => "WITHDRAW-{$withdrawal->id}",
            'bank_code'           => $withdrawal->bank_code,
            'account_holder_name' => $withdrawal->account_owner,
            'account_number'      => $withdrawal->account_number,
            'description'         => "Penarikan Saldo Toko {$store->store_name}",
            'amount'              => (int) $amount,
        ], $store->xendit_sub_account_id);

        if ($disbursement && isset($disbursement['id'])) {
            $withdrawal->update([
                'status'                 => 'completed',
                'xendit_disbursement_id' => $disbursement['id'],
            ]);
        } else {
            // Refund balance if API call fails entirely
            $store->increment('active_balance', $amount);
            $withdrawal->update(['status' => 'failed']);
            return response()->json(['error' => 'Pencairan gagal diproses oleh Xendit.'], 502);
        }

        return response()->json([
            'message'        => 'Penarikan saldo berhasil diproses.',
            'active_balance' => $store->fresh()->active_balance,
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Store;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class StoreController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    /**
     * POST /api/stores
     * Create a supplier's store (one per supplier, verified = false by default).
     */
    public function store(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        // Block duplicate store creation
        if (Store::where('owner_id', $profile->id)->exists()) {
            return response()->json(['error' => 'Anda sudah memiliki toko. Gunakan endpoint UPDATE untuk memperbarui data toko.'], 409);
        }

        $validator = Validator::make($request->all(), [
            'store_name'   => 'required|string|max:255',
            'description'  => 'nullable|string',
            'address'      => 'required|string',
            'location_lat' => 'required|numeric|between:-90,90',
            'location_long'=> 'required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store = Store::create([
            'owner_id'      => $profile->id,
            'store_name'    => $request->store_name,
            'description'   => $request->description,
            'address'       => $request->address,
            'location_lat'  => $request->location_lat,
            'location_long' => $request->location_long,
            'verified'      => false,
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

        $validator = Validator::make($request->all(), [
            'store_name'   => 'sometimes|required|string|max:255',
            'description'  => 'nullable|string',
            'address'      => 'sometimes|required|string',
            'location_lat' => 'sometimes|required|numeric|between:-90,90',
            'location_long'=> 'sometimes|required|numeric|between:-180,180',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store->update($request->only(['store_name', 'description', 'address', 'location_lat', 'location_long']));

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
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgriRequest;
use App\Models\Order;
use App\Models\Profile;
use App\Models\Store;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    public function __construct(private NotificationService $notifications) {}

    /**
     * GET /api/admin/dashboard
     * Platform aggregate metrics.
     */
    public function dashboard(): JsonResponse
    {
        return response()->json([
            'total_suppliers'          => Profile::where('role', 'supplier')->count(),
            'verified_suppliers'       => Store::where('verified', true)->count(),
            'pending_verification'     => Store::where('verified', false)->count(),
            'total_customers'          => Profile::where('role', 'customer')->count(),
            'orders_by_status'         => Order::selectRaw('status, count(*) as count')
                                              ->groupBy('status')->pluck('count', 'status'),
            'rfqs_open'                => AgriRequest::where('status', 'open')->count(),
            'rfqs_closed'              => AgriRequest::where('status', 'closed')->count(),
        ]);
    }

    /**
     * GET /api/admin/stores/pending
     * Paginated list of stores awaiting verification (oldest first).
     */
    public function pendingStores(): JsonResponse
    {
        $stores = Store::where('verified', false)
            ->with('owner')
            ->orderBy('created_at', 'asc')
            ->paginate(20);

        return response()->json($stores);
    }

    /**
     * PUT /api/admin/stores/{id}/verify
     * Approve a supplier store.
     */
    public function verifyStore(string $id): JsonResponse
    {
        $store = Store::findOrFail($id);

        $store->update(['verified' => true]);

        $this->notifications->send(
            $store->owner_id,
            'verification_approved',
            "Selamat! Toko {$store->store_name} Anda telah diverifikasi. Anda kini dapat mulai berjualan.",
            $store->id
        );

        return response()->json(['message' => 'Toko berhasil diverifikasi.', 'store' => $store]);
    }

    /**
     * PUT /api/admin/stores/{id}/reject
     * Reject a supplier store with a reason.
     */
    public function rejectStore(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $store = Store::findOrFail($id);

        $this->notifications->send(
            $store->owner_id,
            'verification_rejected',
            "Pengajuan verifikasi toko {$store->store_name} Anda ditolak. Alasan: {$request->reason}",
            $store->id
        );

        return response()->json(['message' => 'Verifikasi toko ditolak.']);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgriRequest;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Profile;
use App\Models\Refund;
use App\Models\Store;
use App\Models\Unit;
use App\Models\Withdrawal;
use App\Services\NotificationService;
use App\Services\XenditService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function __construct(
        private NotificationService $notifications,
        private XenditService $xendit,
    ) {}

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
        $store = Store::with('owner')->findOrFail($id);

        $store->update(['verified' => true]);

        // Attempt to create Xendit Sub-Account (xenPlatform onboarding)
        // If this fails, verification still succeeds — log the error
        try {
            if (!$store->xendit_sub_account_id && $store->owner) {
                $subAccount = $this->xendit->createSubAccount([
                    'email'         => $store->owner->email,
                    'full_name'     => $store->owner->full_name,
                    'business_name' => $store->store_name,
                ]);

                if ($subAccount && isset($subAccount['id'])) {
                    $store->update(['xendit_sub_account_id' => $subAccount['id']]);
                    Log::info('Xendit Sub-Account created for store', [
                        'store_id'        => $store->id,
                        'sub_account_id'  => $subAccount['id'],
                    ]);
                }
            }
        } catch (\Throwable $e) {
            Log::error('Failed to create Xendit Sub-Account on store verify', [
                'store_id' => $store->id,
                'error'    => $e->getMessage(),
            ]);
        }

        $this->notifications->send(
            $store->owner_id,
            'verification_approved',
            "Selamat! Toko {$store->store_name} Anda telah diverifikasi. Anda kini dapat mulai berjualan.",
            $store->id
        );

        return response()->json(['message' => 'Toko berhasil diverifikasi.', 'store' => $store->fresh()]);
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

    // ── User Management ──────────────────────────────────────────────────────

    /**
     * GET /api/admin/users
     * Searchable, paginated list of all platform users.
     */
    public function users(Request $request): JsonResponse
    {
        $search = $request->input('search');
        $role   = $request->input('role');

        $query = Profile::query()->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'ILIKE', "%{$search}%")
                  ->orWhere('email', 'ILIKE', "%{$search}%");
            });
        }

        if ($role) {
            $query->where('role', $role);
        }

        $users = $query->paginate(20);

        return response()->json($users);
    }

    /**
     * POST /api/admin/users/{id}/ban
     * Ban a user account.
     */
    public function banUser(string $id): JsonResponse
    {
        $profile = Profile::findOrFail($id);
        $profile->update(['banned_at' => now()]);
        return response()->json(['message' => 'Akun berhasil diblokir.', 'profile' => $profile]);
    }

    /**
     * POST /api/admin/users/{id}/unban
     * Unban a user account.
     */
    public function unbanUser(string $id): JsonResponse
    {
        $profile = Profile::findOrFail($id);
        $profile->update(['banned_at' => null]);
        return response()->json(['message' => 'Akun berhasil diaktifkan kembali.', 'profile' => $profile]);
    }

    /**
     * POST /api/admin/users/{id}/reset-password
     * Trigger a password reset notification for the user.
     */
    public function resetPassword(string $id): JsonResponse
    {
        $profile = Profile::findOrFail($id);

        // Trigger Supabase password reset via notification
        $this->notifications->send(
            $profile->id,
            'password_reset',
            "Admin telah meminta reset password untuk akun Anda ({$profile->email}). Silakan cek email Anda.",
            null
        );

        return response()->json(['message' => "Link reset password telah dikirim ke {$profile->email}."]);
    }

    // ── B2B Registration ─────────────────────────────────────────────────────

    /**
     * POST /api/admin/b2b-register
     * Manually create a B2B corporate account (supplier or customer).
     */
    public function b2bRegister(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'full_name'       => 'required|string|max:255',
            'business_name'   => 'required|string|max:255',
            'email'           => 'required|email|unique:profiles,email',
            'role'            => 'required|in:supplier,customer',
            'phone'           => 'nullable|string|max:30',
            'business_address'=> 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Create the profile entry (Supabase handles auth separately; this creates the profile record)
        $profile = Profile::create([
            'id'        => Str::uuid()->toString(),
            'email'     => $request->email,
            'full_name' => $request->full_name,
            'role'      => $request->role,
            'phone'     => $request->phone,
        ]);

        // Auto-create a placeholder store for B2B suppliers
        $store = null;
        if ($request->role === 'supplier') {
            $store = Store::create([
                'owner_id'      => $profile->id,
                'store_name'    => $request->business_name,
                'description'   => "Mitra B2B AgriDirect",
                'address'       => $request->business_address ?? '-',
                'location_lat'  => 0,
                'location_long' => 0,
                'verified'      => true, // B2B suppliers are pre-verified
            ]);
        }

        return response()->json([
            'message' => 'Akun B2B berhasil dibuat.',
            'profile' => $profile,
            'store'   => $store,
        ], 201);
    }

    // ── Platform Finance & Withdrawal ────────────────────────────────────────

    /**
     * GET /api/admin/finance
     * Get Xendit Master Account balance.
     */
    public function finance(Request $request): JsonResponse
    {
        $balance = $this->xendit->getBalance('CASH');
        
        return response()->json([
            'xendit_balance' => $balance ?? 0,
        ]);
    }

    /**
     * POST /api/admin/withdraw
     * Admin withdraws funds from Xendit Master Account.
     */
    public function withdraw(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');

        $validator = Validator::make($request->all(), [
            'amount'         => 'required|integer|min:10000',
            'bank_code'      => 'required|string|max:50',
            'account_number' => 'required|string|max:50',
            'account_owner'  => 'required|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $amount = (int) $request->amount;

        // Check if there is already a pending withdrawal
        if (Withdrawal::where('admin_id', $profile->id)->where('status', 'pending')->exists()) {
            return response()->json(['error' => 'Anda masih memiliki penarikan yang sedang diproses.'], 422);
        }

        // Check balance
        $balance = $this->xendit->getBalance('CASH');
        if ($balance === null || $balance < $amount) {
            return response()->json(['error' => 'Saldo Master Account tidak mencukupi atau gagal diambil.'], 422);
        }

        $withdrawal = Withdrawal::create([
            'admin_id'       => $profile->id,
            'amount'         => $amount,
            'bank_code'      => $request->bank_code,
            'account_number' => $request->account_number,
            'account_owner'  => $request->account_owner,
            'status'         => 'pending',
        ]);

        // Trigger disbursement via Xendit
        // For Master Account withdrawal, we DO NOT pass the second parameter (subAccountId)
        $disbursement = $this->xendit->createDisbursement([
            'external_id'         => "WD-ADMIN-{$withdrawal->id}",
            'idempotency_key'     => "WD-ADMIN-{$withdrawal->id}",
            'bank_code'           => $request->bank_code,
            'account_holder_name' => $request->account_owner,
            'account_number'      => $request->account_number,
            'description'         => "Penarikan Dana Platform AgriDirect",
            'amount'              => $amount,
            'email_to'            => $profile->email ? [$profile->email] : [],
        ]);

        if (!$disbursement) {
            $withdrawal->update(['status' => 'failed']);
            return response()->json(['error' => 'Gagal memproses penarikan ke Xendit.'], 500);
        }

        $withdrawal->update([
            'xendit_disbursement_id' => $disbursement['id'],
            'status'                 => strtolower($disbursement['status']) === 'completed' ? 'completed' : 'pending',
        ]);

        return response()->json([
            'message' => 'Penarikan berhasil diproses.',
            'withdrawal' => $withdrawal,
        ]);
    }

    // ── Transaction Ledger ───────────────────────────────────────────────────

    /**
     * GET /api/admin/ledger?granularity=monthly|weekly|daily
     * Aggregated transaction summaries.
     */
    public function ledger(Request $request): JsonResponse
    {
        $granularity = $request->input('granularity', 'monthly');

        switch ($granularity) {
            case 'daily':
                $groupFormat  = 'YYYY-MM-DD';
                $truncate     = 'day';
                $limit        = 30;
                break;
            case 'weekly':
                $groupFormat  = 'IYYY-IW'; // ISO year-week
                $truncate     = 'week';
                $limit        = 12;
                break;
            default: // monthly
                $groupFormat  = 'YYYY-MM';
                $truncate     = 'month';
                $limit        = 12;
        }

        $rows = DB::table('orders')
            ->selectRaw("TO_CHAR(DATE_TRUNC('{$truncate}', created_at), '{$groupFormat}') as period")
            ->selectRaw('COUNT(*) as total_orders')
            ->selectRaw('SUM(total_price) as total_revenue')
            ->selectRaw('SUM(COALESCE(admin_fee, 0) + COALESCE(service_fee, 0)) as platform_revenue')
            ->whereNotIn('status', ['cancelled'])
            ->groupByRaw("DATE_TRUNC('{$truncate}', created_at)")
            ->orderByRaw("DATE_TRUNC('{$truncate}', created_at) DESC")
            ->limit($limit)
            ->get();

        $summary = [
            'total_orders'     => $rows->sum('total_orders'),
            'total_revenue'    => $rows->sum('total_revenue'),
            'platform_revenue' => $rows->sum('platform_revenue'),
        ];

        return response()->json([
            'granularity' => $granularity,
            'summary'     => $summary,
            'rows'        => $rows->reverse()->values(),
        ]);
    }

    // ── Master Data ─────────────────────────────────────────────────────────
    // Category and Unit CRUD are handled by CategoryController and UnitController

    // ── Dispute Management ───────────────────────────────────────────────────

    /**
     * GET /api/admin/disputes
     * Paginated list of pending refund complaints for Admin review.
     */
    public function disputes(Request $request): JsonResponse
    {
        $refunds = Refund::where('status', 'pending')
            ->with(['order.customer', 'order.store'])
            ->latest()
            ->paginate(20);

        return response()->json($refunds);
    }

    /**
     * PUT /api/admin/disputes/{id}/resolve
     * Resolve a customer complaint/dispute.
     */
    public function resolveDispute(Request $request, string $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'action' => 'required|in:approve,reject',
            'reason' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $refund = Refund::with(['order', 'order.store', 'order.customer'])->findOrFail($id);

        if ($refund->status !== 'pending') {
            return response()->json(['error' => 'Komplain ini sudah diselesaikan sebelumnya.'], 422);
        }

        $order = $refund->order;
        $action = $request->action;

        DB::transaction(function () use ($refund, $order, $action, $request) {
            if ($action === 'approve') {
                // 1. Admin sides with Customer -> Refund the customer
                $refund->update(['status' => 'approved']);
                $order->update(['status' => 'refunded']);

                $escrowYangTertahan = $order->total_price - $order->service_fee - $order->admin_fee;

                if ($order->payment_method === 'cod') {
                    // Deduct from supplier active balance since they hold the cash
                    $order->store()->decrement('active_balance', $refund->amount);
                    \App\Models\StorePenalty::create([
                        'store_id' => $order->store_id,
                        'order_id' => $order->id,
                        'penalty_amount' => $refund->amount,
                        'reason' => 'Pengembalian dana komplain (COD) disetujui Admin: ' . $request->reason,
                    ]);
                } else {
                    // Decrement escrow visually
                    $order->store()->decrement('escrow_balance', $escrowYangTertahan);
                    
                    // NEW LOGIC: Pull funds directly from supplier's Xendit Sub-Account
                    if ($order->store->xendit_sub_account_id) {
                        $this->xendit->createTransferToMaster(
                            $order->store->xendit_sub_account_id,
                            (int) $refund->amount,
                            "REFUND_PULL_{$order->id}"
                        );
                    }

                    \App\Models\StorePenalty::create([
                        'store_id' => $order->store_id,
                        'order_id' => $order->id,
                        'penalty_amount' => $refund->amount,
                        'reason' => 'Pengembalian dana komplain disetujui Admin. Dana ditarik dari Sub-Account: ' . $request->reason,
                    ]);
                }

                // 2. Disburse funds to customer via Xendit
                if ($refund->bank_code && $refund->account_number && $order->payment_method !== 'cod') {
                    $disbursement = $this->xendit->createDisbursement([
                        'external_id'         => "REFUND-{$refund->id}",
                        'idempotency_key'     => "REFUND-{$refund->id}",
                        'bank_code'           => $refund->bank_code,
                        'account_holder_name' => $refund->account_name ?? 'Customer AgriDirect',
                        'account_number'      => $refund->account_number,
                        'description'         => "Pengembalian Dana AgriDirect - Pesanan {$order->id}",
                        'amount'              => (int) $refund->amount,
                    ]);
                    if (!$disbursement) {
                        Log::error("Failed to disburse refund for ID: {$refund->id}");
                    }
                }

                // Notifications
                $this->notifications->send($order->customer_id, 'order_completed', "Komplain pesanan {$order->id} Anda disetujui. Dana akan dikembalikan.", $order->id);
                $this->notifications->send($order->store->owner_id, 'order_completed', "Komplain dari pembeli pada pesanan {$order->id} disetujui oleh Admin. Saldo telah ditarik.", $order->id);

            } else {
                // 1. Admin sides with Supplier -> Reject complaint, complete order
                $refund->update([
                    'status' => 'failed',
                    'failure_reason' => $request->reason,
                ]);
                $order->update([
                    'status' => 'completed',
                    'payment_status' => 'paid',
                ]);

                // 2. Execute normal payout logic to supplier
                $subtotal = $order->total_price - $order->delivery_fee - $order->service_fee - $order->admin_fee;
                $supplierPlatformFee = $subtotal * 0.01;
                $totalKeuntunganPlatform = $order->service_fee + $supplierPlatformFee;

                if ($order->payment_method === 'cod') {
                    if ($totalKeuntunganPlatform > 0) {
                        if ($order->store->xendit_sub_account_id) {
                            $this->xendit->createTransferToMaster(
                                $order->store->xendit_sub_account_id,
                                $totalKeuntunganPlatform,
                                "COD_FEE_{$order->id}"
                            );
                        }
                        $order->store()->decrement('active_balance', $totalKeuntunganPlatform);
                    }
                } else {
                    $escrowYangTertahan = $order->total_price - $order->service_fee - $order->admin_fee;
                    $hakBersihSupplier  = $escrowYangTertahan - $supplierPlatformFee;

                    if ($escrowYangTertahan > 0) {
                        $order->store()->decrement('escrow_balance', $escrowYangTertahan);
                        $order->store()->increment('active_balance', $hakBersihSupplier);
                    }
                }

                // Notifications
                $this->notifications->send($order->customer_id, 'refund_rejected', "Komplain pesanan {$order->id} ditolak Admin. Alasan: {$request->reason}", $order->id);
                $this->notifications->send($order->store->owner_id, 'complaint_rejected', "Komplain pembeli pada pesanan {$order->id} ditolak Admin. Dana telah diteruskan ke saldo Anda.", $order->id);
            }
        });

        return response()->json(['message' => 'Sengketa berhasil diselesaikan.']);
    }
}

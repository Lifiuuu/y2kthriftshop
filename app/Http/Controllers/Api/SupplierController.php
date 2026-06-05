<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class SupplierController extends Controller
{
    /**
     * GET /api/supplier/sales-summary?months=12
     * Returns per-month order count and revenue for the authenticated supplier.
     */
    public function salesSummary(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $months  = max(1, min(24, (int) $request->input('months', 12)));

        $store = Store::where('owner_id', $profile->id)->first();

        if (!$store) {
            return response()->json(['months' => [], 'total_revenue' => 0, 'total_orders' => 0]);
        }

        $rows = DB::table('orders')
            ->join('order_items', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->where('products.store_id', $store->id)
            ->whereNotIn('orders.status', ['cancelled'])
            ->where('orders.created_at', '>=', now()->subMonths($months)->startOfMonth())
            ->selectRaw("TO_CHAR(DATE_TRUNC('month', orders.created_at), 'YYYY-MM') as month")
            ->selectRaw("COUNT(DISTINCT orders.id) as order_count")
            ->selectRaw("SUM(order_items.subtotal) as revenue")
            ->groupByRaw("DATE_TRUNC('month', orders.created_at)")
            ->orderByRaw("DATE_TRUNC('month', orders.created_at) ASC")
            ->get();

        return response()->json([
            'months'        => $rows,
            'total_revenue' => $rows->sum('revenue'),
            'total_orders'  => $rows->sum('order_count'),
        ]);
    }

    /**
     * GET /api/supplier/balance
     * Returns the supplier's financial balance: escrow, active, and recent penalties.
     */
    public function balance(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store   = Store::where('owner_id', $profile->id)->firstOrFail();

        $penalties = $store->penalties()
            ->with('order')
            ->latest()
            ->take(20)
            ->get();

        return response()->json([
            'escrow_balance' => $store->escrow_balance,
            'active_balance' => $store->active_balance,
            'penalties'      => $penalties,
        ]);
    }
}

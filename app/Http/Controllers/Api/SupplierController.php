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

        // Revenue for supplier = subtotal_items + delivery_fee (what they actually receive)
        // Platform fee (admin_fee + service_fee) is retained by AgriDirect — NOT supplier income
        $rows = DB::table('orders')
            ->join('order_items', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.store_id', $store->id)
            ->where('orders.status', 'completed')
            ->where('orders.created_at', '>=', now()->subMonths($months)->startOfMonth())
            ->selectRaw("TO_CHAR(DATE_TRUNC('month', orders.created_at), 'YYYY-MM') as month")
            ->selectRaw("COUNT(DISTINCT orders.id) as order_count")
            ->selectRaw("SUM(order_items.quantity * order_items.unit_price) + MAX(orders.delivery_fee) as revenue")
            ->groupByRaw("DATE_TRUNC('month', orders.created_at), orders.id")
            ->orderByRaw("DATE_TRUNC('month', orders.created_at) ASC")
            ->get();

        // Re-group by month to aggregate properly (subquery approach)
        $monthly = DB::table('orders')
            ->where('store_id', $store->id)
            ->where('status', 'completed')
            ->where('created_at', '>=', now()->subMonths($months)->startOfMonth())
            ->selectRaw("TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') as month")
            ->selectRaw("COUNT(*) as order_count")
            ->selectRaw("SUM(total_price - COALESCE(admin_fee, 0) - COALESCE(service_fee, 0)) as revenue")
            ->groupByRaw("DATE_TRUNC('month', created_at)")
            ->orderByRaw("DATE_TRUNC('month', created_at) ASC")
            ->get();

        $activeOrders = DB::table('orders')
            ->where('store_id', $store->id)
            ->whereIn('status', ['pending', 'processing'])
            ->count();

        $totalProducts = DB::table('products')
            ->where('store_id', $store->id)
            ->where('is_active', true)
            ->count();

        return response()->json([
            'months'         => $monthly,
            'total_revenue'  => $monthly->sum('revenue'),
            'total_orders'   => $monthly->sum('order_count'),
            'active_orders'  => $activeOrders,
            'total_products' => $totalProducts,
        ]);
    }
    /**
     * GET /api/supplier/sales-recap
     * Returns a summary and list of orders for the sales recap report.
     */
    public function salesRecap(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        $store = Store::where('owner_id', $profile->id)->first();

        if (!$store) {
            return response()->json(['orders' => [], 'summary' => ['total_revenue' => 0, 'total_orders' => 0]]);
        }

        $startDate = $request->input('start_date', $store->created_at->format('Y-m-d'));
        $endDate = $request->input('end_date', now()->format('Y-m-d'));
        $status = $request->input('status', 'completed');
        $paymentMethod = $request->input('payment_method', 'all');

        $query = Order::with(['customer', 'items'])
            ->where('store_id', $store->id)
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);

        if ($status !== 'all') {
            if ($status === 'belum_bayar') {
                $query->where('status', 'pending')->where('payment_status', '!=', 'paid');
            } elseif ($status === 'dikemas') {
                $query->where(function ($q) {
                    $q->where('status', 'processing')
                      ->orWhere(function ($q2) {
                          $q2->where('status', 'pending')->where('payment_status', 'paid');
                      });
                });
            } elseif ($status === 'dikembalikan') {
                $query->whereIn('status', ['komplain', 'refunded']);
            } elseif ($status === 'dibatalkan') {
                $query->where('status', 'cancelled');
            } elseif ($status === 'dikirim') {
                $query->where('status', 'shipped');
            } elseif ($status === 'selesai') {
                $query->where('status', 'completed');
            } else {
                $query->where('status', $status);
            }
        } else {
            $query->whereNotIn('status', ['cancelled']);
        }

        if ($paymentMethod !== 'all') {
            $query->where('payment_method', $paymentMethod);
        }

        $orders = $query->orderBy('created_at', 'desc')->get();

        $totalRevenue = 0;
        $totalDeliveryFee = 0;
        foreach ($orders as $order) {
            foreach ($order->items as $item) {
                $totalRevenue += ($item->quantity * $item->unit_price);
            }
            $totalDeliveryFee += $order->delivery_fee;
        }

        return response()->json([
            'summary' => [
                'total_revenue' => $totalRevenue,
                'total_delivery_fee' => $totalDeliveryFee,
                'total_orders' => $orders->count(),
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'orders' => $orders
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

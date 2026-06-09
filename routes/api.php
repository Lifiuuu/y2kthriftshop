<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StoreController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\BiddingController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\XenditWebhookController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| AgriDirect API Routes
|--------------------------------------------------------------------------
| All routes are prefixed with /api via bootstrap/app.php
|
| Middleware aliases:
|   jwt          → ValidateSupabaseJWT (any authenticated role)
|   jwt:supplier → ValidateSupabaseJWT role=supplier
|   jwt:customer → ValidateSupabaseJWT role=customer
|   jwt:admin    → ValidateSupabaseJWT role=admin
*/

// ── Health check (for Railway/Render deployment) ───────────────────────────
Route::get('/health', fn() => response()->json(['status' => 'ok', 'app' => 'AgriDirect']));

// ── Public routes ─────────────────────────────────────────────────────────
Route::post('/auth/register', [AuthController::class, 'register']);
// Supabase auth webhooks (user created)
Route::post('/supabase/webhook', [\App\Http\Controllers\Api\SupabaseWebhookController::class, 'handle']);

// Xendit payment webhook (public — validated via x-callback-token header)
Route::post('/webhooks/xendit', [XenditWebhookController::class, 'handle']);

// Public product browsing (geo-filtered catalog)
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// Public store info & etalase
Route::get('/stores/{id}', [StoreController::class, 'show']);
Route::get('/stores/{id}/products', [StoreController::class, 'storeProducts']);

// Public master data
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/units', [UnitController::class, 'index']);

// ── Authenticated routes (any role) ───────────────────────────────────────
Route::middleware('jwt')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/me', [AuthController::class, 'updateProfile']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markRead']);

    // Order detail (Customer & Supplier)
    Route::get('/orders/{id}', [OrderController::class, 'show']);
});

// ── Customer routes ────────────────────────────────────────────────────────
Route::middleware('jwt:customer')->group(function () {
    // Orders - Spot Market
    Route::post('/orders', [OrderController::class, 'store']);
    Route::put('/orders/{id}/cancel', [OrderController::class, 'cancel']);
    Route::post('/orders/scan-barcode', [OrderController::class, 'scanBarcode']);
    Route::get('/orders', [OrderController::class, 'index']);

    // Xendit payment flow
    Route::post('/orders/{id}/release-funds', [OrderController::class, 'releaseFunds']);
    Route::post('/orders/{id}/complaint', [OrderController::class, 'complaint']);

    // Bidding (RFQ) - Consumer side
    Route::post('/requests', [BiddingController::class, 'storeRequest']);
    Route::get('/requests', [BiddingController::class, 'myRequests']);
    Route::get('/requests/{id}/bids', [BiddingController::class, 'listBids']);
    Route::put('/requests/{id}/accept-bid', [BiddingController::class, 'acceptBid']);
});

// ── Supplier routes ────────────────────────────────────────────────────────
Route::middleware('jwt:supplier')->group(function () {
    // Store management
    Route::post('/stores', [StoreController::class, 'store']);
    Route::put('/stores/{id}', [StoreController::class, 'update']);
    Route::get('/supplier/store', [StoreController::class, 'my']);

    // Product management
    Route::get('/supplier/products', [ProductController::class, 'supplierIndex']);
    Route::post('/supplier/products', [ProductController::class, 'store']);
    Route::put('/supplier/products/{id}', [ProductController::class, 'update']);
    Route::delete('/supplier/products/{id}', [ProductController::class, 'destroy']);

    // Orders - Supplier side
    Route::get('/supplier/orders', [OrderController::class, 'supplierIndex']);
    Route::put('/supplier/orders/{id}/ship', [OrderController::class, 'ship']);

    // Bidding - Supplier side (RFQ board + bid submission)
    Route::get('/supplier/requests', [BiddingController::class, 'supplierBoard']);
    Route::post('/bids', [BiddingController::class, 'submitBid']);

    // Sales analytics
    Route::get('/supplier/sales-summary', [SupplierController::class, 'salesSummary']);
    Route::get('/supplier/sales-recap', [SupplierController::class, 'salesRecap']);

    // Financial balance (Xendit escrow + active balance)
    Route::get('/supplier/balance', [SupplierController::class, 'balance']);
    Route::post('/supplier/withdraw', [StoreController::class, 'withdraw']);
});

// ── Admin routes ───────────────────────────────────────────────────────────
Route::middleware('jwt:admin')->prefix('admin')->group(function () {
    // Dashboard
    Route::get('/dashboard', [AdminController::class, 'dashboard']);

    // Store verification
    Route::get('/stores/pending', [AdminController::class, 'pendingStores']);
    Route::put('/stores/{id}/verify', [AdminController::class, 'verifyStore']);
    Route::put('/stores/{id}/reject', [AdminController::class, 'rejectStore']);

    // User management
    Route::get('/users', [AdminController::class, 'users']);
    Route::post('/users/{id}/ban', [AdminController::class, 'banUser']);
    Route::post('/users/{id}/unban', [AdminController::class, 'unbanUser']);
    Route::post('/users/{id}/reset-password', [AdminController::class, 'resetPassword']);

    // B2B Registration
    Route::post('/b2b-register', [AdminController::class, 'b2bRegister']);

    // Platform Finance
    Route::get('/finance', [AdminController::class, 'finance']);
    Route::post('/withdraw', [AdminController::class, 'withdraw']);

    // Transaction Ledger
    Route::get('/ledger', [AdminController::class, 'ledger']);

    // Dispute management (Xendit refund approval)
    Route::get('/disputes', [AdminController::class, 'disputes']);
    Route::put('/disputes/{id}/resolve', [AdminController::class, 'resolveDispute']);
    Route::post('/orders/{id}/refund', [OrderController::class, 'processRefund']);

    // Master Data — Categories
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // Master Data — Units
    Route::post('/units', [UnitController::class, 'store']);
    Route::put('/units/{id}', [UnitController::class, 'update']);
    Route::delete('/units/{id}', [UnitController::class, 'destroy']);
});

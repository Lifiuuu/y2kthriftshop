<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StoreController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\BiddingController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AdminController;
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

// Public product browsing (geo-filtered catalog)
Route::get('/products', [ProductController::class, 'index']);

// Public store info
Route::get('/stores/{id}', [StoreController::class, 'show']);

// ── Authenticated routes (any role) ───────────────────────────────────────
Route::middleware('jwt')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);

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
    Route::post('/orders/{id}/confirm-payment', [OrderController::class, 'confirmPayment']);
    Route::put('/orders/{id}/cancel', [OrderController::class, 'cancel']);
    Route::post('/orders/scan-barcode', [OrderController::class, 'scanBarcode']);
    Route::get('/orders', [OrderController::class, 'index']);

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
});

// ── Admin routes ───────────────────────────────────────────────────────────
Route::middleware('jwt:admin')->prefix('admin')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/stores/pending', [AdminController::class, 'pendingStores']);
    Route::put('/stores/{id}/verify', [AdminController::class, 'verifyStore']);
    Route::put('/stores/{id}/reject', [AdminController::class, 'rejectStore']);
});

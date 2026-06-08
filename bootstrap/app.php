<?php

use App\Http\Middleware\ValidateSupabaseJWT;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\DB;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Register JWT middleware alias used in routes
        $middleware->alias([
            'jwt' => ValidateSupabaseJWT::class,
        ]);

        // Append CORS headers to all API responses
        $middleware->appendToGroup('api', \Illuminate\Http\Middleware\HandleCors::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->renderable(function (QueryException $e, $request) {
            if (! str_contains($e->getMessage(), '25P02')) {
                return null;
            }

            DB::purge(config('database.default'));

            if ($request->is('api/*')) {
                return response()->json([
                    'error' => 'Transaksi database gagal. Silakan coba lagi dalam beberapa detik.',
                    'code'  => 'DB_TRANSACTION_ABORTED',
                ], 503);
            }

            return null;
        });
    })->create();

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class SupabaseWebhookController extends Controller
{
    /**
     * Handle Supabase auth webhooks (user created)
     * Verifies HMAC signature when `SUPABASE_WEBHOOK_SECRET` is set.
     */
    public function handle(Request $request): JsonResponse
    {
        $raw = $request->getContent();

        // Verify signature or token if configured
        $secret = env('SUPABASE_WEBHOOK_SECRET');
        if ($secret) {
            // Prefer HMAC header if provided
            $sigHeader = $request->header('x-supabase-signature') ?? $request->header('x-signature');
            $tokenHeader = $request->header('x-supabase-webhook-token') ?? $request->header('x-webhook-token');

            if ($sigHeader) {
                $computed = hash_hmac('sha256', $raw, $secret);
                if (!hash_equals($computed, $sigHeader)) {
                    Log::warning('Supabase webhook signature mismatch', ['computed' => $computed, 'header' => $sigHeader]);
                    return response()->json(['error' => 'Invalid signature'], 403);
                }
            } elseif ($tokenHeader) {
                // Accept static token header for simpler Supabase config
                if (!hash_equals($secret, $tokenHeader)) {
                    Log::warning('Supabase webhook token mismatch');
                    return response()->json(['error' => 'Invalid token'], 403);
                }
            } else {
                Log::warning('Supabase webhook missing verification header');
                return response()->json(['error' => 'Missing signature or token'], 400);
            }
        }

        $payload = $request->json()->all();

        // Accept several payload shapes. Try to find the user record.
        $user = null;
        if (isset($payload['user']) && is_array($payload['user'])) {
            $user = $payload['user'];
        } elseif (isset($payload['record']) && is_array($payload['record'])) {
            $user = $payload['record'];
        } elseif (isset($payload['event']) && isset($payload['event']['user'])) {
            $user = $payload['event']['user'];
        }

        if (!$user) {
            Log::info('Supabase webhook received but no user found', ['payload' => $payload]);
            return response()->json(['ok' => true]);
        }

        $id = $user['id'] ?? $user['user_id'] ?? null;
        $email = $user['email'] ?? null;
        $metadata = $user['user_metadata'] ?? ($user['user_meta'] ?? []);

        if (!$id || !$email) {
            Log::warning('Supabase webhook missing id or email', ['user' => $user]);
            return response()->json(['error' => 'Missing user id or email'], 400);
        }

        $role = $metadata['role'] ?? 'customer';
        $fullName = $metadata['full_name'] ?? $metadata['name'] ?? null;
        $phone = $metadata['phone'] ?? null;

        $existing = Profile::find($id);

        $profile = Profile::updateOrCreate(
            ['id' => $id],
            [
                'email' => $email,
                'full_name' => $fullName ?? $existing?->full_name ?? explode('@', $email)[0],
                'role' => in_array($role, ['supplier', 'customer', 'admin'])
                    ? $role
                    : ($existing?->role ?? 'customer'),
                'phone' => $phone !== null && $phone !== ''
                    ? $phone
                    : $existing?->phone,
            ]
        );

        Log::info('Supabase webhook synced profile', ['id' => $id]);

        return response()->json(['profile' => $profile], 201);
    }
}

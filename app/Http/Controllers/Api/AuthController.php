<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * POST /api/auth/register
     * Creates a profiles row after Supabase signUp completes on the frontend.
     * The frontend calls this with the Supabase JWT after successful signup.
     */
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'id'        => 'required|uuid',
            'email'     => 'required|email|unique:profiles,email',
            'full_name' => 'required|string|max:255',
            'role'      => 'required|in:supplier,customer',
            'phone'     => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $profile = Profile::create([
            'id'        => $request->id,
            'email'     => $request->email,
            'full_name' => $request->full_name,
            'role'      => $request->role,
            'phone'     => $request->phone,
        ]);

        $this->syncSupabaseAuthUser($request->id, [
            'full_name' => $request->full_name,
            'phone' => $request->phone,
            'role' => $request->role,
        ]);

        return response()->json(['profile' => $profile], 201);
    }

    /**
     * GET /api/auth/me
     * Returns the authenticated user's profile (requires JWT middleware).
     */
    public function me(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        return response()->json(['profile' => $profile->load('store')]);
    }

    /**
     * PUT /api/auth/me
     * Updates the authenticated user's profile.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $profile = $request->get('auth_profile');
        
        $validator = Validator::make($request->all(), [
            'full_name' => 'sometimes|required|string|max:255',
            'phone'     => 'nullable|string|max:20',
            'avatar_url'=> 'nullable|string|url',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $profile->update($request->only(['full_name', 'phone', 'avatar_url']));

        $this->syncSupabaseAuthUser($profile->id, [
            'full_name' => $profile->full_name,
            'phone' => $profile->phone,
            'role' => $profile->role,
        ]);

        return response()->json(['profile' => $profile]);
    }

    private function syncSupabaseAuthUser(string $userId, array $metadata): void
    {
        $supabaseUrl = config('services.supabase.url');
        $serviceKey = config('services.supabase.service_key');

        if (!$supabaseUrl || !$serviceKey) {
            Log::warning('Supabase auth sync skipped: missing service configuration', [
                'user_id' => $userId,
            ]);
            return;
        }

        $response = Http::withToken($serviceKey)
            ->acceptJson()
            ->asJson()
            ->put(rtrim($supabaseUrl, '/') . '/auth/v1/admin/users/' . $userId, [
                'phone' => $metadata['phone'] ?? null,
                'phone_confirm' => filled($metadata['phone'] ?? null),
                'user_metadata' => [
                    'full_name' => $metadata['full_name'] ?? null,
                    'phone' => $metadata['phone'] ?? null,
                    'role' => $metadata['role'] ?? null,
                ],
            ]);

        if (!$response->successful()) {
            Log::warning('Supabase auth sync failed', [
                'user_id' => $userId,
                'status' => $response->status(),
                'body' => $response->json(),
            ]);
        }
    }
}

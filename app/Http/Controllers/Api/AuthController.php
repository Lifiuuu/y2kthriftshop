<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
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
}

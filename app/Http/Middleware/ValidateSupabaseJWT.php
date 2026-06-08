<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\JWK;
use Illuminate\Support\Facades\Http;
use App\Models\Profile;
use Symfony\Component\HttpFoundation\Response;

class ValidateSupabaseJWT
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['error' => 'Unauthenticated. Token tidak ditemukan.'], 401);
        }

        try {
            // Set leeway to tolerate clock drift (e.g. local PHP server lagging behind Supabase)
            JWT::$leeway = 60;

            // Try to validate using JWKS from Supabase (tokens are signed with ES/RS algorithms)
            $supabaseUrl = rtrim(config('services.supabase.url') ?? '', '/');
            $jwks = cache()->remember('supabase_jwks', 60 * 60, function () use ($supabaseUrl) {
                $url = $supabaseUrl . '/auth/v1/.well-known/jwks.json';
                $res = Http::get($url);
                // Ensure we always return an array (or empty array) to avoid boolean/null types
                if ($res->ok()) {
                    $data = $res->json();
                    return is_array($data) ? $data : [];
                }
                return [];
            });

            if (!empty($jwks) && is_array($jwks)) {
                $keys = JWK::parseKeySet($jwks);
                $decoded = JWT::decode($token, $keys);
            } else {
                // Fallback: try HS256 with project JWT secret (legacy)
                $jwtSecret = config('services.supabase.jwt_secret');
                $decoded = JWT::decode($token, new Key($jwtSecret, 'HS256'));
            }

            // Extract user sub (UUID) from JWT
            $userId = $decoded->sub ?? null;
            $userRole = $decoded->user_metadata->role ?? ($decoded->role ?? 'customer');
            $userEmail = $decoded->email ?? '';
            $userFullName = $decoded->user_metadata->full_name ?? 'User';

            if (!$userId) {
                return response()->json(['error' => 'Token tidak valid: sub tidak ditemukan.'], 401);
            }

            // Find or create profile from token data (auto-sync)
            $profile = Profile::find($userId);

            if (!$profile) {
                // Auto-create profile if missing in this database (e.g., fresh production DB)
                $profile = Profile::create([
                    'id' => $userId,
                    'email' => $userEmail,
                    'full_name' => $userFullName,
                    'role' => $userRole,
                ]);
            }

            // Role check if roles are specified in middleware
            if (!empty($roles) && !in_array($profile->role, $roles)) {
                return response()->json(['error' => 'Akses ditolak. Peran tidak sesuai.'], 403);
            }

            // Inject authenticated profile into request
            $request->merge(['auth_profile' => $profile]);
            $request->setUserResolver(fn() => $profile);

        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('JWT Validation Failed: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'token_prefix' => substr($token, 0, 10) . '...',
                'supabase_url_set' => !empty(config('services.supabase.url')),
                'jwt_secret_set' => !empty(config('services.supabase.jwt_secret'))
            ]);
            return response()->json(['error' => 'Token tidak valid atau sudah kadaluarsa.', 'detail' => $e->getMessage()], 401);
        }

        return $next($request);
    }
}

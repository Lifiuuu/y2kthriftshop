import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getApiBaseUrl } from '@/lib/runtime'

type LaravelProfile = {
  id: string
  email: string
  full_name: string
  role: 'supplier' | 'customer' | 'admin'
  phone?: string | null
}

function pickFullName(user: {
  email?: string | null
  user_metadata?: Record<string, unknown> | null
}) {
  const metadata = user.user_metadata ?? {}
  const fullName = metadata.full_name ?? metadata.name ?? metadata.display_name

  if (typeof fullName === 'string' && fullName.trim()) {
    return fullName.trim()
  }

  if (typeof user.email === 'string' && user.email.includes('@')) {
    return user.email.split('@')[0]
  }

  return 'Pengguna Google'
}

function pickRole(user: { user_metadata?: Record<string, unknown> | null }) {
  const metadata = user.user_metadata ?? {}
  return metadata.role === 'supplier' ? 'supplier' : 'customer'
}

function pickPhone(user: {
  phone?: string | null
  user_metadata?: Record<string, unknown> | null
}) {
  if (typeof user.phone === 'string' && user.phone.trim()) {
    return user.phone.trim()
  }

  const metadata = user.user_metadata ?? {}
  if (typeof metadata.phone === 'string' && metadata.phone.trim()) {
    return metadata.phone.trim()
  }

  return null
}

async function postLaravelJson<T>(
  path: string,
  accessToken: string,
  body?: Record<string, unknown>
) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })

  const text = await response.text()
  let payload: T | null = null

  if (text) {
    try {
      payload = JSON.parse(text) as T
    } catch {
      payload = null
    }
  }

  return {
    ok: response.ok,
    status: response.status,
    payload,
  }
}

async function syncProfileToLaravel(
  accessToken: string,
  user: {
    id: string
    email?: string | null
    phone?: string | null
    user_metadata?: Record<string, unknown> | null
  }
) {
  const meResult = await postLaravelJson<{ profile: LaravelProfile }>('/auth/me', accessToken)

  if (meResult.ok && meResult.payload?.profile) {
    return meResult.payload.profile
  }

  const profilePayload = {
    id: user.id,
    email: user.email ?? '',
    full_name: pickFullName(user),
    role: pickRole(user),
    phone: pickPhone(user),
  }

  const registerResult = await postLaravelJson<{ profile: LaravelProfile }>('/auth/register', accessToken, profilePayload)

  if (registerResult.ok && registerResult.payload?.profile) {
    return registerResult.payload.profile
  }

  if (registerResult.status === 422) {
    const retryResult = await postLaravelJson<{ profile: LaravelProfile }>('/auth/me', accessToken)
    if (retryResult.ok && retryResult.payload?.profile) {
      return retryResult.payload.profile
    }
  }

  return null
}

function buildRedirectPath(role: LaravelProfile['role'] | 'customer') {
  if (role === 'admin') {
    return '/admin/dashboard'
  }

  if (role === 'supplier') {
    return '/supplier/dashboard'
  }

  return '/dashboard'
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(new URL('/auth?error=oauth_missing_code', request.url))
  }

  const cookieStore = await cookies()
  const response = NextResponse.redirect(new URL('/dashboard', request.url))

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.session || !data.user) {
    return NextResponse.redirect(new URL('/auth?error=oauth_exchange_failed', request.url))
  }

  const profile = await syncProfileToLaravel(data.session.access_token, data.user)
  const role = profile?.role ?? pickRole(data.user)
  const redirectTarget = new URL(buildRedirectPath(role), request.url)

  response.headers.set('Location', redirectTarget.toString())

  return response
}
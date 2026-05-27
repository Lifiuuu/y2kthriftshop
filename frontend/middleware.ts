import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { buildRuntimeSnapshot, requirePublicEnv, summarizeRuntimeIssues } from './lib/runtime'

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard', '/supplier', '/admin', '/scan']
// Routes that admin-only can access
const ADMIN_ROUTES = ['/admin']
// Routes that supplier-only can access
const SUPPLIER_ROUTES = ['/supplier']
// Routes that customer can access (but supplier cannot)
const CUSTOMER_ROUTES = ['/dashboard', '/scan']

export async function middleware(request: NextRequest) {
  
  return NextResponse.next();

  const { pathname } = request.nextUrl
  const runtime = buildRuntimeSnapshot()
  const issues = summarizeRuntimeIssues(runtime)

  // Skip API routes and static files
  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.startsWith('/public') || pathname.startsWith('/diagnostics')) {
    return NextResponse.next()
  }

  if (issues.length > 0) {
    console.error('[AgriDirect][middleware] Missing runtime config', {
      pathname,
      host: request.nextUrl.hostname || '',
      issues,
    })

    const diagnosticsUrl = new URL('/diagnostics', request.url)
    diagnosticsUrl.searchParams.set('reason', 'missing-config')
    diagnosticsUrl.searchParams.set('issues', issues.map((issue) => issue.key).join(','))
    return NextResponse.redirect(diagnosticsUrl)
  }

  const isProtected = PROTECTED_ROUTES.some(r => pathname.startsWith(r))
  if (!isProtected) return NextResponse.next()

  const response = NextResponse.next()

  try {
    // Read Supabase session from cookies
    const supabase = createServerClient(
      requirePublicEnv('NEXT_PUBLIC_SUPABASE_URL'),
      requirePublicEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (cookies) => {
            cookies.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      const loginUrl = new URL('/auth', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Get role from cookie first (set by AuthContext), then fallback to user_metadata
    const role: string = request.cookies.get('user_role')?.value || session?.user?.user_metadata?.role || 'customer'
    // Admin gate
    if (ADMIN_ROUTES.some(r => pathname.startsWith(r)) && role !== 'admin') {
      return NextResponse.redirect(new URL('/403', request.url))
    }

    // Supplier gate — redirect suppliers trying to access customer-only routes
    if (CUSTOMER_ROUTES.some(r => pathname.startsWith(r)) && role === 'supplier') {
      return NextResponse.redirect(new URL('/supplier/dashboard', request.url))
    }

    // Customer gate — redirect customers trying to access supplier routes
    if (SUPPLIER_ROUTES.some(r => pathname.startsWith(r)) && role === 'customer') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return response
  } catch (error) {
    console.error('[AgriDirect][middleware] Supabase session check failed', {
      pathname,
      host: request.nextUrl.hostname || '',
      error,
    })

    const diagnosticsUrl = new URL('/diagnostics', request.url)
    diagnosticsUrl.searchParams.set('reason', 'supabase-auth-failed')
    return NextResponse.redirect(diagnosticsUrl)
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

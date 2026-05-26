import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard', '/supplier', '/admin', '/scan']
// Routes that admin-only can access
const ADMIN_ROUTES = ['/admin']
// Routes that supplier-only can access
const SUPPLIER_ROUTES = ['/supplier']
// Routes that customer can access (but supplier cannot)
const CUSTOMER_ROUTES = ['/dashboard', '/scan']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip API routes and static files
  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.startsWith('/public')) {
    return NextResponse.next()
  }

  // DEVELOPMENT: skip auth middleware on localhost to allow client-side auth flows
  // This prevents server-side redirects while developing with local Supabase sessions
  // and tokens stored in browser localStorage.
  const host = request.nextUrl.hostname || ''
  // if (process.env.NODE_ENV === 'development' || host.includes('localhost')) {
  //   return NextResponse.next()
  // }

  const isProtected = PROTECTED_ROUTES.some(r => pathname.startsWith(r))
  if (!isProtected) return NextResponse.next()

  const response = NextResponse.next()

  // Read Supabase session from cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
  const role: string = request.cookies.get('user_role')?.value || session.user.user_metadata?.role || 'customer'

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
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

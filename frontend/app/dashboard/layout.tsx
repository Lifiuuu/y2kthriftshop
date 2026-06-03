"use client"

import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { CartProvider, useCart } from '@/contexts/CartContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { FloatingChat } from '@/components/FloatingChat'
import {
  ShoppingBag, MessageCircle, Bell, Menu, X, LogOut,
  Loader2, ListOrdered, FileText, User, Search, ChevronDown
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { api, Category } from '@/lib/api'

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()
  const { totalItems } = useCart()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  
  const profileRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  // Close profile dropdown and search dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    api.categories.list()
      .then(r => setCategories(r.categories))
      .catch(() => {})
  }, [])

  // Sync search input with URL if it changes
  useEffect(() => {
    const q = searchParams.get('q')
    setSearchQuery(q || '')
  }, [searchParams])

  const handleSignOut = async () => {
    try { await signOut() } finally { router.push('/') }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchFocused(false)
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    if (searchQuery.trim()) {
      router.push(`/dashboard/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (profile && profile.role !== 'customer') return null

  const mobileNavLinks = [
    { href: '/dashboard', label: 'Eksplor', icon: ShoppingBag, exact: true },
    { href: '/dashboard/pesanan', label: 'Pesanan Saya', icon: ListOrdered },
    { href: '/dashboard/lelang', label: 'Papan Lelang', icon: FileText },
    { href: '/dashboard/chat', label: 'Chat', icon: MessageCircle },
    { href: '/dashboard/profil', label: 'Profil', icon: User },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── Top Navbar ────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[100] bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between relative">

          {/* Left Side */}
          <div className="flex items-center gap-3 z-10">
            {/* Mobile hamburger */}
            <button
              id="customer-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5 text-slate-700" />
            </button>

            {/* Logo */}
            <Link href="/dashboard" className="logo text-lg shrink-0">
              Agri<span>Direct</span>
            </Link>
          </div>

          {/* Search Bar (center) */}
          <div className="flex-1 md:flex-none md:absolute md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl px-4 z-[200]">
            <div ref={searchRef} className="relative">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  {/* Note: User wanted icon removed from inside search previously */}
                  <input
                    id="customer-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    placeholder="Cari produk, sayur, buah..."
                    autoComplete="off"
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--green-nature)]/30 focus:border-[var(--green-nature)] transition-all"
                  />
                </div>
              </form>
              
              {/* Category Dropdown */}
              {searchFocused && !pathname.startsWith('/dashboard/search') && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 py-3 z-[200] max-h-64 overflow-y-auto">
                  <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Filter Kategori</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false)
                      router.push('/dashboard/search?cat=Semua')
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    Semua Kategori
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSearchFocused(false)
                        router.push(`/dashboard/search?cat=${cat.slug}`)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Cluster */}
          <div className="flex items-center gap-1 shrink-0 z-10">
            {/* Notifications */}
            <div className="hidden md:block">
              <NotificationDropdown />
            </div>

            {/* Cart */}
            <Link
              id="customer-cart-btn"
              href="/dashboard/keranjang"
              aria-label={`Keranjang (${totalItems} item)`}
              className="relative p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-amber-500 text-white text-[9px] font-extrabold flex items-center justify-center rounded-full border-2 border-white">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative hidden md:block">
              <button
                id="customer-profile-btn"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm">
                  {profile?.full_name?.charAt(0).toUpperCase() ?? 'U'}
                </div>
                <span className="text-sm font-medium text-slate-700 max-w-[100px] truncate hidden lg:block">
                  {profile?.full_name?.split(' ')[0]}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-[200]">
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-sm font-bold text-slate-900">{profile?.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link href="/dashboard/pesanan" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition-colors">
                      <ListOrdered className="w-4 h-4 text-slate-400" /> Pesanan Saya
                    </Link>
                    <Link href="/dashboard/lelang" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition-colors">
                      <FileText className="w-4 h-4 text-slate-400" /> Lelang Saya
                    </Link>
                  </div>
                  <div className="border-t border-gray-50 pt-1">
                    <button onClick={handleSignOut}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 w-full transition-colors">
                      <LogOut className="w-4 h-4" /> Keluar Akun
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Mobile Drawer ─────────────────────────────────────────────────── */}
      {drawerOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-[110] md:hidden" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-72 bg-white z-[120] md:hidden flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <Link href="/dashboard" className="logo text-lg" onClick={() => setDrawerOpen(false)}>
                Agri<span>Direct</span>
              </Link>
              <button onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User info */}
            <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold">
                {profile?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate">{profile?.full_name}</p>
                <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {mobileNavLinks.map((link) => {
                const Icon = link.icon
                const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
                return (
                  <Link key={link.href} href={link.href} onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                        : 'text-slate-600 hover:bg-gray-50'
                      }`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-gray-100">
              <button onClick={handleSignOut}
                className="flex items-center gap-2 w-full px-4 py-3 text-sm font-bold text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
                <LogOut className="w-4 h-4" /> Keluar Akun
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ── Page Content ──────────────────────────────────────────────────── */}
      <main className="flex-1">
        <div className="max-w-[1400px] mx-auto px-4 py-6">
          {children}
        </div>
      </main>

      {/* ── Floating Chat Widget (persists across all /dashboard/** routes) ── */}
      <FloatingChat isOpen={chatOpen} onToggle={() => setChatOpen((v) => !v)} />

    </div>
  )
}

import { Suspense } from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <CartProvider>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>}>
          <DashboardLayoutInner>{children}</DashboardLayoutInner>
        </Suspense>
      </CartProvider>
    </NotificationProvider>
  )
}


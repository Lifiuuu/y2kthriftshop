"use client"

import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { CartProvider, useCart } from '@/contexts/CartContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { FloatingChat } from '@/components/FloatingChat'
import {
  ShoppingBag, MessageCircle, Bell, Menu, X, LogOut,
  Loader2, ListOrdered, FileText, User, Search, ChevronDown, Leaf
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
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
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
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col font-sans text-[#1A3626]">

      {/* ── Top Navbar ────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[100] bg-white border-b border-[#EAE5D9] shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between relative">

          {/* Left Side */}
          <div className="flex items-center gap-3 z-10">
            {/* Mobile hamburger */}
            <button
              id="customer-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="md:hidden p-2 rounded-xl hover:bg-[#F4EFE6] text-[#1A3626] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo */}
            <Link href="/dashboard" className="logo text-xl flex items-center gap-1.5 font-serif font-bold text-[#1A3626] shrink-0">
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
                <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
              </div>
              Agri<span className="text-amber-600 italic">Direct</span>
            </Link>
          </div>

          {/* Search Bar (center) */}
          <div className="flex-1 md:flex-none md:absolute md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-xl px-4 z-[200]">
            <div ref={searchRef} className="relative">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    id="customer-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    placeholder="Cari hasil bumi..."
                    autoComplete="off"
                    className="w-full px-4 py-2.5 text-sm bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium placeholder:text-[#1A3626]/40"
                  />
                </div>
              </form>
              
              {/* Category Dropdown */}
              {searchFocused && !pathname.startsWith('/dashboard/search') && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-[#EAE5D9] py-3 z-[200] max-h-64 overflow-y-auto">
                  <p className="px-4 text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-[0.2em] mb-2">Filter Komoditas</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false)
                      router.push('/dashboard/search?cat=Semua')
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-serif font-medium text-[#1A3626] hover:bg-[#F4EFE6] hover:text-amber-700 transition-colors"
                  >
                    Semua Komoditas
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSearchFocused(false)
                        router.push(`/dashboard/search?cat=${cat.slug}`)
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm font-serif font-medium text-[#1A3626] hover:bg-[#F4EFE6] hover:text-amber-700 transition-colors"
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
              className="relative p-2 text-[#1A3626] hover:bg-[#F4EFE6] hover:text-amber-600 rounded-xl transition-colors"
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
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-[#F4EFE6] border border-transparent hover:border-[#EAE5D9] transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-bold text-sm shadow-sm border border-[#2A4A38]">
                  {profile?.full_name?.charAt(0).toUpperCase() ?? 'U'}
                </div>
                <span className="text-sm font-medium text-[#1A3626] max-w-[100px] truncate hidden lg:block">
                  {profile?.full_name?.split(' ')[0]}
                </span>
                <ChevronDown className={`w-4 h-4 text-[#1A3626]/50 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#EAE5D9] py-2 z-[200]">
                  <div className="px-4 py-4 border-b border-[#EAE5D9]">
                    <p className="font-serif font-bold text-lg text-[#1A3626]">{profile?.full_name}</p>
                    <p className="text-xs text-[#1A3626]/60 truncate mt-0.5">{profile?.email}</p>
                  </div>
                  <div className="py-2">
                    <Link href="/dashboard/profil" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1A3626] hover:bg-[#F4EFE6] transition-colors">
                      <User className="w-4 h-4 text-[#1A3626]/50" /> Profil
                    </Link>
                    <Link href="/dashboard/pesanan" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1A3626] hover:bg-[#F4EFE6] transition-colors">
                      <ListOrdered className="w-4 h-4 text-[#1A3626]/50" /> Pesanan Saya
                    </Link>
                    <Link href="/dashboard/lelang" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#1A3626] hover:bg-[#F4EFE6] transition-colors">
                      <FileText className="w-4 h-4 text-[#1A3626]/50" /> Lelang Saya
                    </Link>
                  </div>
                  <div className="border-t border-[#EAE5D9] pt-2">
                    <button onClick={handleSignOut}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors">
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
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110] md:hidden" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-72 bg-[#FAFAF8] z-[120] md:hidden flex flex-col shadow-2xl border-r border-[#EAE5D9]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAE5D9] bg-white">
              <Link href="/dashboard" className="logo text-xl flex items-center gap-1.5 font-serif font-bold text-[#1A3626]" onClick={() => setDrawerOpen(false)}>
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
                  <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
                </div>
                Agri<span className="text-amber-600 italic">Direct</span>
              </Link>
              <button onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl hover:bg-[#F4EFE6] text-[#1A3626] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User info */}
            <div className="px-5 py-5 border-b border-[#EAE5D9] bg-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-bold text-lg shadow-sm border border-[#2A4A38]">
                {profile?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="font-serif font-bold text-lg text-[#1A3626] truncate leading-tight">{profile?.full_name}</p>
                <p className="text-xs text-[#1A3626]/60 truncate mt-0.5">{profile?.email}</p>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
              {mobileNavLinks.map((link) => {
                const Icon = link.icon
                const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
                return (
                  <Link key={link.href} href={link.href} onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all ${isActive
                        ? 'bg-[#1A3626] text-[#F4EFE6] shadow-md'
                        : 'text-[#1A3626] hover:bg-white hover:shadow-sm border border-transparent hover:border-[#EAE5D9]'
                      }`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-amber-400' : 'text-[#1A3626]/50'}`} />
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-[#EAE5D9] bg-white">
              <button onClick={handleSignOut}
                className="flex items-center gap-2 w-full px-4 py-3.5 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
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
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>}>
          <DashboardLayoutInner>{children}</DashboardLayoutInner>
        </Suspense>
      </CartProvider>
    </NotificationProvider>
  )
}

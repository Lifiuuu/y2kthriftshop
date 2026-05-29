"use client"

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { CartProvider, useCart } from '@/contexts/CartContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { Store, ShoppingBag, ListOrdered, FileText, ScanLine, LogOut, Loader2, Bell, Menu, X, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()
  const { totalItems } = useCart()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    try {
      await signOut()
    } finally {
      router.push('/')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (profile && profile.role !== 'customer') {
    return null
  }

  const navLinks = [
    { href: '/dashboard', label: 'Eksplor', icon: Store, exact: true },
    { href: '/dashboard/lelang', label: 'Lelang Saya', icon: FileText },
    { href: '/dashboard/pesanan', label: 'Pesanan', icon: ListOrdered },
    { href: '/dashboard/chat', label: 'Chat', icon: MessageCircle },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">

      {/* Mobile sidebar overlay + off-canvas */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="w-64 bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-40 md:hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <Link href="/dashboard" className="logo">
                Agri<span>Direct</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-md hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1 overflow-y-auto">
              {navLinks.map((link) => {
                const Icon = link.icon
                const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--green-mist)] text-[var(--green-deep)]'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[var(--green-nature)]' : 'text-gray-400'}`} />
                    {link.label}
                  </Link>
                )
              })}
            </nav>
            <div className="p-4 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-4 px-2">
                <div className="w-10 h-10 rounded-full bg-[var(--green-nature)] flex items-center justify-center text-white font-bold">
                  {profile?.full_name?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-gray-900 truncate">{profile?.full_name}</p>
                  <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" /> Keluar
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ── Sidebar (Desktop) ──────────────────────────────────────────────── */}
      <aside className={`${collapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-200 hidden md:flex flex-col fixed inset-y-0 z-10 transition-all duration-150` }>
        <div className={`p-6 border-b border-gray-100 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <Link href="/dashboard" className="logo">
            {!collapsed ? (
              <>
                Agri<span>Direct</span>
              </>
            ) : (
              <div className="w-8 h-8 rounded-full bg-[var(--green-nature)] flex items-center justify-center text-white font-bold">
                {profile?.full_name?.charAt(0).toUpperCase() ?? 'A'}
              </div>
            )}
          </Link>
          <span className={`${collapsed ? 'hidden' : 'badge badge-green mt-2 text-[10px]'}`}>Portal Konsumen</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-3 rounded-lg font-medium transition-colors ${
                  isActive 
                    ? 'bg-[var(--green-mist)] text-[var(--green-deep)]' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[var(--green-nature)]' : 'text-gray-400'}`} />
                <span className={`${collapsed ? 'hidden' : ''}`}>{link.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3 mb-4 px-2'}`}>
            <div className={`w-10 h-10 rounded-full bg-[var(--green-nature)] flex items-center justify-center text-white font-bold ${collapsed ? '' : ''}`}>
              {profile?.full_name?.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-gray-900 truncate">{profile?.full_name}</p>
                <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
              </div>
            )}
          </div>
          <div className={`${collapsed ? 'flex justify-center' : ''}`}>
            <button 
              onClick={handleSignOut}
              className={`${collapsed ? 'p-2 rounded-full text-red-600 hover:bg-red-50' : 'flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg'} transition-colors`}
            >
              <LogOut className="w-4 h-4" />
              {!collapsed && 'Keluar'}
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ──────────────────────────────────────────────── */}
      <main className={`flex-1 ${collapsed ? 'md:ml-20' : 'md:ml-64'} flex flex-col min-h-screen` }>
        
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <button onClick={() => setSidebarOpen(true)} aria-label="Open sidebar" className="p-2 rounded-md hover:bg-gray-100">
                <Menu className="w-6 h-6" />
              </button>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setCollapsed((s) => !s)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden md:inline-flex p-2 rounded-md hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link href="/dashboard" className={`logo text-lg ${collapsed ? 'hidden' : 'inline-flex'}`}>
                Agri<span>Direct</span>
              </Link>
            </div>
            <div className="md:hidden">
              <Link href="/dashboard" className="logo text-lg">
                Agri<span>Direct</span>
              </Link>
            </div>
          </div>
          <div className="hidden md:block">
            {/* Breadcrumbs or page title could go here */}
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <NotificationDropdown />
            
            <Link href="/dashboard/keranjang" className="text-gray-500 relative hover:text-[var(--green-nature)] transition-colors">
              <ShoppingBag className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--amber-sun)] text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>

      </main>

      {/* Bottom navigation removed per user request */}

    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <CartProvider>
        <DashboardLayoutInner>{children}</DashboardLayoutInner>
      </CartProvider>
    </NotificationProvider>
  )
}

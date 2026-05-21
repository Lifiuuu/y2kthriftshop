'use client'

import { useAuth } from '@/contexts/AuthContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { LayoutDashboard, Store, Package, Handshake, LogOut, Loader2, Bell } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

function SupplierLayoutInner({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  // Double check role
  if (profile && profile.role !== 'supplier') {
    return null // middleware should have caught this
  }

  const navLinks = [
    { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/supplier/toko', label: 'Toko Saya', icon: Store },
    { href: '/supplier/produk', label: 'Produk', icon: Package },
    { href: '/supplier/lelang', label: 'Papan Lelang', icon: Handshake },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      
      {/* ── Sidebar (Desktop) ──────────────────────────────────────────────── */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed inset-y-0 z-20">
        <div className="p-6 border-b border-gray-100">
          <Link href="/supplier/dashboard" className="logo">
            Agri<span>Direct</span>
          </Link>
          <span className="badge badge-amber mt-2 text-[10px]">Portal Pemasok</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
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
            <div className="w-10 h-10 rounded-full bg-[var(--green-pale)] flex items-center justify-center text-[var(--green-nature)] font-bold">
              {profile?.full_name?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 truncate">{profile?.full_name}</p>
              <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <button 
            onClick={signOut}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ──────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-20">
          <Link href="/supplier/dashboard" className="logo text-lg">
            Agri<span>Direct</span>
          </Link>
          <div className="flex items-center gap-4">
            <NotificationDropdown />
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>

      </main>

      {/* ── Bottom Navigation (Mobile) ─────────────────────────────────────── */}
      <nav className="bottom-nav md:hidden">
        {navLinks.map((link) => {
          const Icon = link.icon
          const isActive = pathname.startsWith(link.href)
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="bottom-nav-icon" />
              <span>{link.label.split(' ')[0]}</span>
            </Link>
          )
        })}
      </nav>

    </div>
  )
}

export default function SupplierLayout({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <SupplierLayoutInner>{children}</SupplierLayoutInner>
    </NotificationProvider>
  )
}

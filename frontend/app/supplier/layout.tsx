'use client'

import { useAuth } from '@/contexts/AuthContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { LayoutDashboard, Store, Package, Handshake, LogOut, Loader2, MessageCircle, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { FloatingChat } from '@/components/FloatingChat'

function SupplierLayoutInner({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    if (!loading && (!profile || profile.role !== 'supplier')) {
      router.replace('/')
    }
  }, [loading, profile, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (!profile || profile.role !== 'supplier') {
    return null
  }

  const navLinks = [
    { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/supplier/toko', label: 'Toko Saya', icon: Store },
    { href: '/supplier/produk', label: 'Produk', icon: Package },
    { href: '/supplier/lelang', label: 'Papan Lelang', icon: Handshake },
    { href: '/supplier/pesanan', label: 'Pesanan', icon: Package },
    { href: '/supplier/rekap', label: 'Rekap Penjualan', icon: FileSpreadsheet },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-[var(--emerald-soft)] to-slate-100 flex flex-col md:flex-row relative">
      
      {/* ── Sidebar (Desktop) ──────────────────────────────────────────────── */}
      <aside className="w-64 bg-white/70 backdrop-blur-2xl border-r border-emerald-900/5 hidden md:flex flex-col fixed inset-y-0 z-20 shadow-[4px_0_24px_rgba(10,77,38,0.02)]">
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
                className={`group flex items-center gap-3 px-4 py-3 mx-2 rounded-2xl font-medium transition-all duration-300 relative overflow-hidden ${
                  isActive 
                    ? 'bg-white/90 backdrop-blur-md text-[var(--green-nature)] shadow-sm border border-white/50' 
                    : 'text-slate-600 hover:bg-white/40 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-[var(--green-nature)] rounded-r-full shadow-[0_0_8px_rgba(10,77,38,0.4)]" />
                )}
                <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-[var(--green-nature)]' : 'text-slate-400'}`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center justify-between p-3 bg-white/60 backdrop-blur-md rounded-2xl border border-white/50 shadow-sm mx-2">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-[var(--green-nature)] to-[var(--amber-sun)] shadow-inner flex items-center justify-center text-white font-bold">
                {profile?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-800 truncate">{profile?.full_name}</p>
                <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
              </div>
            </div>
            <button 
              onClick={signOut}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 ring-1 ring-transparent hover:ring-red-100 flex-shrink-0"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ──────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        
        {/* Top Navbar (Mobile & Desktop) */}
        <header className="bg-white/80 backdrop-blur-md border-b border-emerald-900/5 p-4 flex items-center justify-between md:justify-end sticky top-0 z-[100] shadow-sm">
          <Link href="/supplier/dashboard" className="logo text-lg md:hidden">
            Agri<span>Direct</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <NotificationDropdown />
            
            {/* Desktop Profile Dropdown equivalent to sidebar, just simpler for header if needed, but since sidebar has it, let's just keep the header clean or add it as requested by Task 6.1 */}
            <div className="hidden md:flex items-center gap-3 pr-2">
              <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-[var(--green-nature)] to-[var(--amber-sun)] shadow-inner flex items-center justify-center text-white font-bold text-sm">
                {profile?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden max-w-[120px]">
                <p className="text-sm font-bold text-slate-800 truncate">{profile?.full_name?.split(' ')[0]}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
        
        <FloatingChat isOpen={chatOpen} onToggle={() => setChatOpen(v => !v)} />

      </main>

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

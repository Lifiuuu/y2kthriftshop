'use client'

import { useAuth } from '@/contexts/AuthContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { NotificationDropdown } from '@/components/NotificationDropdown'
import { LayoutDashboard, Store, Package, Handshake, LogOut, Loader2, MessageCircle, FileSpreadsheet, Leaf } from 'lucide-react'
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
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    )
  }

  if (!profile || profile.role !== 'supplier') {
    return null
  }

  const navLinks = [
    { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/supplier/toko', label: 'Profil Toko', icon: Store },
    { href: '/supplier/produk', label: 'Katalog Komoditas', icon: Package },
    { href: '/supplier/lelang', label: 'Bursa Lelang', icon: Handshake },
    { href: '/supplier/pesanan', label: 'Kelola Pesanan', icon: Package },
    { href: '/supplier/rekap', label: 'Rekap Penjualan', icon: FileSpreadsheet },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col md:flex-row relative font-sans">
      
      {/* ── Sidebar (Desktop) ──────────────────────────────────────────────── */}
      <aside className="w-64 bg-white border-r border-[#EAE5D9] hidden md:flex flex-col fixed inset-y-0 z-20 shadow-sm">
        <div className="p-6 border-b border-[#EAE5D9]">
          <Link href="/supplier/dashboard" className="text-xl flex items-center gap-1.5 font-serif font-bold text-[#1A3626] mb-2">
            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
              <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
            </div>
            Agri<span className="text-amber-600 italic">Direct</span>
          </Link>
          <span className="inline-block px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase tracking-widest rounded-full">
            Portal Suplier
          </span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`group flex items-center gap-3 px-4 py-3 mx-2 rounded-xl font-medium transition-all duration-300 relative overflow-hidden ${
                  isActive 
                    ? 'bg-[#1A3626] text-[#F4EFE6] shadow-sm' 
                    : 'text-[#1A3626]/60 hover:bg-[#F4EFE6] hover:text-[#1A3626]'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-amber-500 rounded-r-full" />
                )}
                <Icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-amber-400' : 'text-[#1A3626]/40'}`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#EAE5D9]">
          <div className="flex items-center justify-between p-3 bg-[#FAFAF8] rounded-xl border border-[#EAE5D9] mx-2">
            <Link href="/supplier/profile" className="flex items-center gap-3 overflow-hidden group">
              <div className="w-10 h-10 shrink-0 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-serif font-bold border border-[#EAE5D9] group-hover:ring-2 ring-amber-500 transition-all overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile?.full_name?.charAt(0).toUpperCase()
                )}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-[#1A3626] truncate group-hover:text-amber-600 transition-colors">{profile?.full_name}</p>
                <p className="text-[10px] text-[#1A3626]/50 truncate uppercase tracking-widest">{profile?.email}</p>
              </div>
            </Link>
            <button 
              onClick={signOut}
              className="p-2 text-[#1A3626]/40 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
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
        <header className="bg-white/80 backdrop-blur-md border-b border-[#EAE5D9] p-4 flex items-center justify-between md:justify-end sticky top-0 z-[100] shadow-sm">
          <Link href="/supplier/dashboard" className="text-lg flex items-center gap-1.5 font-serif font-bold text-[#1A3626] md:hidden">
            <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
              <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
            </div>
            Agri<span className="text-amber-600 italic">Direct</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <NotificationDropdown />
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

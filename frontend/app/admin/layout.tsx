'use client'

import { useAuth } from '@/contexts/AuthContext'
import { LayoutDashboard, Users, Store, LogOut, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  // Admin gate
  if (profile && profile.role !== 'admin') {
    return null // middleware should handle redirect
  }

  const navLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/verifikasi', label: 'Verifikasi Toko', icon: Store },
    { href: '/admin/users', label: 'Manajemen Pengguna', icon: Users },
    { href: '/admin/b2b-registrasi', label: 'Registrasi B2B', icon: Store },
    { href: '/admin/master-data', label: 'Master Data', icon: Store },
    { href: '/admin/ledger', label: 'Laporan Transaksi', icon: Store },
  ]

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      <aside className="w-72 bg-[#031F10] text-white hidden md:flex flex-col fixed inset-y-0 z-20 shadow-2xl shadow-green-900/20 border-r border-[#0A4D26]/30">
        <div className="p-8 border-b border-[#0A4D26]/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="text-2xl font-black text-white flex items-center gap-1 tracking-tight relative z-10">
            Agri<span className="text-[var(--amber-sun)]">Direct</span>
          </div>
          <div className="mt-4 inline-flex items-center px-3.5 py-1.5 bg-[#0A4D26]/50 border border-[#0A4D26] text-emerald-200 text-xs font-bold rounded-xl uppercase tracking-widest shadow-inner relative z-10">
            Portal Admin
          </div>
        </div>
        
        <nav className="flex-1 p-5 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl font-bold transition-all duration-300 group ${
                  isActive 
                    ? 'bg-[#0A4D26] text-white shadow-lg shadow-emerald-900/20 border-l-4 border-[var(--amber-sun)]' 
                    : 'text-emerald-100/60 hover:bg-[#063318] hover:text-white border-l-4 border-transparent hover:border-emerald-500/50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[var(--amber-sun)]' : 'text-emerald-100/50 group-hover:text-emerald-300'} transition-colors`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-5 border-t border-[#0A4D26]/30">
          <button 
            onClick={async () => {
              await signOut()
              window.location.href = '/auth'
            }}
            className="flex items-center gap-4 w-full px-4 py-3 text-sm font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all duration-300 group border border-transparent hover:border-red-500/20"
          >
            <div className="p-2 rounded-lg bg-red-500/10 group-hover:bg-red-500/20 transition-colors">
              <LogOut className="w-4 h-4" />
            </div>
            Keluar
          </button>
        </div>
      </aside>

      <main className="flex-1 md:ml-72 flex flex-col min-h-screen relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-slate-200/50 to-transparent pointer-events-none"></div>
        <header className="md:hidden bg-[#031F10] text-white p-4 flex justify-between shadow-md relative z-10">
          <div className="text-xl font-black text-white tracking-tight">Agri<span className="text-[var(--amber-sun)]">Direct</span></div>
        </header>

        <div className="flex-1 p-6 md:p-10 relative z-10">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>


    </div>
  )
}

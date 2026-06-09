'use client'

import { useAuth } from '@/contexts/AuthContext'
import { LayoutDashboard, Users, Store, LogOut, Loader2, Leaf, ShieldAlert, FolderTree, FileBarChart2, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth()
  const pathname = usePathname()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    )
  }

  // Admin gate
  if (profile && profile.role !== 'admin') {
    return null // middleware should handle redirect
  }

  const navLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/komplain', label: 'Resolusi Komplain', icon: AlertTriangle },
    { href: '/admin/verifikasi', label: 'Verifikasi Toko', icon: Store },
    { href: '/admin/users', label: 'Manajemen Pengguna', icon: Users },
    { href: '/admin/b2b-registrasi', label: 'Registrasi B2B', icon: ShieldAlert },
    { href: '/admin/master-data', label: 'Master Data', icon: FolderTree },
    { href: '/admin/ledger', label: 'Laporan Transaksi', icon: FileBarChart2 },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col md:flex-row font-sans text-[#1A3626]">
      <aside className="w-72 bg-[#1A3626] text-[#F4EFE6] hidden md:flex flex-col fixed inset-y-0 z-20 shadow-[4px_0_24px_rgba(26,54,38,0.1)] border-r border-[#2A4A38]">
        <div className="p-8 border-b border-[#2A4A38] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-600/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          
          <Link href="/admin/dashboard" className="text-2xl font-serif font-bold text-[#F4EFE6] flex items-center gap-2 tracking-tight relative z-10">
            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
              <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
            </div>
            <span>Agri<span className="text-amber-600 italic">Direct</span></span>
          </Link>
          
          <div className="mt-5 inline-flex items-center px-3 py-1.5 bg-[#FAFAF8]/10 border border-[#EAE5D9]/20 text-[#F4EFE6] text-[10px] font-bold rounded-full uppercase tracking-widest shadow-sm relative z-10">
            Portal Admin
          </div>
        </div>
        
        <nav className="flex-1 p-5 space-y-2 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all duration-300 group ${
                  isActive 
                    ? 'bg-amber-600 text-[#F4EFE6] shadow-md' 
                    : 'text-[#F4EFE6]/60 hover:bg-[#F4EFE6]/10 hover:text-[#F4EFE6]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#F4EFE6]' : 'text-[#F4EFE6]/50 group-hover:text-[#F4EFE6]'} transition-colors`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-5 border-t border-[#2A4A38]">
          <button 
            onClick={async () => {
              await signOut()
              window.location.href = '/auth'
            }}
            className="flex items-center gap-4 w-full px-4 py-3.5 text-sm font-bold text-[#F4EFE6]/70 hover:text-red-400 hover:bg-red-500/10 rounded-2xl transition-all duration-300 group"
          >
            <div className="p-2 rounded-xl bg-red-500/10 group-hover:bg-red-500/20 text-red-400 transition-colors">
              <LogOut className="w-4 h-4" />
            </div>
            Keluar Sistem
          </button>
        </div>
      </aside>

      <main className="flex-1 md:ml-72 flex flex-col min-h-screen relative">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-[#F4EFE6]/50 to-transparent pointer-events-none"></div>
        <header className="md:hidden bg-[#1A3626] text-[#F4EFE6] p-4 flex justify-between items-center shadow-md relative z-10">
          <div className="text-xl font-serif font-bold flex items-center gap-2">
            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
              <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
            </div>
            <span>Agri<span className="text-amber-600 italic">Direct</span></span>
          </div>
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

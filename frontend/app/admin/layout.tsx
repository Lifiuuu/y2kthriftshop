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
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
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
  ]

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      <aside className="w-64 bg-gray-900 text-white hidden md:flex flex-col fixed inset-y-0 z-20">
        <div className="p-6 border-b border-gray-800">
          <div className="logo text-white">
            Agri<span className="text-blue-400">Direct</span>
          </div>
          <span className="badge badge-blue mt-2 text-[10px]">Portal Admin</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname.startsWith(link.href)
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={signOut}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="md:hidden bg-gray-900 text-white p-4 flex justify-between">
          <div className="logo text-white">Agri<span className="text-blue-400">Direct</span></div>
        </header>

        <div className="flex-1 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile nav */}
      <nav className="bottom-nav md:hidden bg-gray-900 border-t-0">
        {navLinks.map((link) => {
          const Icon = link.icon
          const isActive = pathname.startsWith(link.href)
          return (
            <Link key={link.href} href={link.href} className={`bottom-nav-item ${isActive ? 'text-blue-400' : 'text-gray-400'}`}>
              <Icon className="bottom-nav-icon" />
              <span>{link.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

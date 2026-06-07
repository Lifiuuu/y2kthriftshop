'use client'

import { Loader2, Search, Users, Ban, ShieldCheck, Mail, MoreVertical } from 'lucide-react'
import { useAdminUsers } from './useAdminUsers'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { useState, useRef, useEffect } from 'react'
import { Profile } from '@/lib/api'

// ── Dropdown Component ────────────────────────────────────────────────────────

function ActionDropdown({ user, onBan, onReset, isProcessing }: { user: Profile, onBan: (id: string, isBanned: boolean) => void, onReset: (id: string) => void, isProcessing: string | null }) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const isBanned = !!user.banned_at

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-full text-[#1A3626]/40 hover:text-amber-600 hover:bg-[#F4EFE6] transition-colors">
        <MoreVertical className="w-5 h-5" />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 z-50 border border-[#EAE5D9] overflow-hidden">
          <div className="py-1">
            <button
              onClick={() => { setIsOpen(false); onReset(user.id) }}
              disabled={isProcessing === user.id}
              className="w-full text-left px-4 py-3 text-sm font-bold text-[#1A3626]/80 hover:bg-[#F4EFE6]/50 flex items-center gap-3 transition-colors"
            >
              <Mail className="w-4 h-4 text-amber-600" /> Reset Password
            </button>
            <button
              onClick={() => { setIsOpen(false); onBan(user.id, isBanned) }}
              disabled={isProcessing === user.id || user.role === 'admin'}
              className={`w-full text-left px-4 py-3 text-sm font-bold flex items-center gap-3 transition-colors ${
                isBanned ? 'text-[#1A3626] hover:bg-[#1A3626]/5' : 'text-red-600 hover:bg-red-50'
              } ${user.role === 'admin' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isBanned ? (
                <><ShieldCheck className="w-4 h-4" /> Aktifkan Akun</>
              ) : (
                <><Ban className="w-4 h-4" /> Blokir Akun</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const { users, isLoading, search, setSearch, isProcessing, toggleBan, resetPassword, toast } = useAdminUsers()

  return (
    <div className="font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Manajemen Pengguna</h1>
          <p className="text-[#1A3626]/60 font-medium text-lg">Kelola akun pelanggan, pemasok, dan admin dalam ekosistem.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-[2rem] mb-8 shadow-sm border border-[#EAE5D9]">
        <div className="relative max-w-md">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-amber-600 w-5 h-5 pointer-events-none" />
          <input 
            type="text" 
            placeholder="Cari nama atau email..." 
            className="w-full pl-14 pr-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium"
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden min-h-[400px]">
        {isLoading && users.length === 0 ? (
          <div className="flex justify-center py-24"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-[#FAFAF8] rounded-full flex items-center justify-center mb-6 border border-[#EAE5D9]">
              <Users className="w-10 h-10 text-amber-600/50" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Tidak ada pengguna</h3>
            <p className="text-[#1A3626]/60 font-medium max-w-md leading-relaxed">Coba gunakan kata kunci pencarian lain.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Pengguna</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Peran</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Bergabung</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5D9]">
                {users.map(user => {
                  const isBanned = !!user.banned_at
                  return (
                    <tr key={user.id} className="hover:bg-[#F4EFE6]/30 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-serif font-bold text-xl shrink-0 shadow-sm border border-[#EAE5D9]">
                            {user.full_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-[#1A3626] text-base group-hover:text-amber-600 transition-colors">{user.full_name}</p>
                            <p className="text-sm font-medium text-[#1A3626]/50">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="px-4 py-1.5 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626]/70 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-medium text-[#1A3626]/60">
                          {format(new Date(user.created_at || new Date()), 'dd MMM yyyy', { locale: localeId })}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                          isBanned ? 'bg-red-50 text-red-600 border border-red-200/50' : 'bg-[#FAFAF8] text-[#1A3626] border border-[#1A3626]/20'
                        }`}>
                          {isBanned ? 'Diblokir' : 'Aktif'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <ActionDropdown user={user} onBan={toggleBan} onReset={resetPassword} isProcessing={isProcessing} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toast && <div className={`fixed bottom-4 right-4 px-6 py-4 rounded-2xl shadow-xl font-bold text-sm z-50 ${toast.type === 'success' ? 'bg-[#1A3626] text-[#F4EFE6] border border-[#2A4A38]' : 'bg-red-600 text-white border border-red-700'}`}>{toast.msg}</div>}
    </div>
  )
}

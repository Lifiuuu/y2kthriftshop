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
      <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
        <MoreVertical className="w-5 h-5" />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 z-50 border border-slate-100 overflow-hidden">
          <div className="py-1">
            <button
              onClick={() => { setIsOpen(false); onReset(user.id) }}
              disabled={isProcessing === user.id}
              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
            >
              <Mail className="w-4 h-4 text-slate-400" /> Reset Password
            </button>
            <button
              onClick={() => { setIsOpen(false); onBan(user.id, isBanned) }}
              disabled={isProcessing === user.id || user.role === 'admin'}
              className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 ${
                isBanned ? 'text-emerald-600 hover:bg-emerald-50' : 'text-red-600 hover:bg-red-50'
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
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Manajemen Pengguna</h1>
          <p className="text-slate-500 mt-2">Kelola akun pelanggan, pemasok, dan admin dalam ekosistem.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl mb-6 shadow-sm border border-slate-100">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
          <input 
            type="text" 
            placeholder="Cari nama atau email..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden min-h-[400px]">
        {isLoading && users.length === 0 ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-emerald-600" /></div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">Tidak ada pengguna</h3>
            <p className="text-slate-500 max-w-md">Coba gunakan kata kunci pencarian lain.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pengguna</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Peran</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bergabung</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(user => {
                  const isBanned = !!user.banned_at
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                            {user.full_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{user.full_name}</p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-500">
                          {format(new Date(user.created_at || new Date()), 'dd MMM yyyy', { locale: localeId })}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm ${
                          isBanned ? 'bg-red-50 text-red-600 border border-red-200/50' : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
                        }`}>
                          {isBanned ? 'Diblokir' : 'Aktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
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

      {toast && <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>{toast.msg}</div>}
    </div>
  )
}

'use client'

import { StoreIcon, Loader2 } from 'lucide-react'
import { useAdminVerifikasi } from './useAdminVerifikasi'
import { StoreSlideOver } from './StoreSlideOver'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default function AdminVerificationPage() {
  const { stores, isLoading, isProcessing, handleVerify, handleReject, selectedStore, setSelectedStore } = useAdminVerifikasi()

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-[var(--green-nature)]" /></div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Verifikasi Toko</h1>
        <p className="text-slate-500 mt-2">Tinjau dan setujui pendaftaran toko baru dalam ekosistem AgriDirect.</p>
      </div>

      {stores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm text-center">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <StoreIcon className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">Antrean Kosong</h3>
          <p className="text-slate-500 max-w-md">Semua toko pemasok yang mendaftar telah melalui proses verifikasi.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Toko</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pemilik</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tgl Daftar</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stores.map(store => (
                  <tr 
                    key={store.id} 
                    onClick={() => setSelectedStore(store)}
                    className="hover:bg-emerald-50/50 transition-colors group cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                          {store.store_name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                          {store.store_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-600">
                        {store.owner?.full_name || 'Tidak diketahui'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-500">
                        {format(new Date(store.created_at || new Date()), 'dd MMM yyyy', { locale: id })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200/50 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">
                        Menunggu
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide Over Panel */}
      <StoreSlideOver 
        store={selectedStore} 
        onClose={() => setSelectedStore(null)} 
        onVerify={handleVerify} 
        onReject={handleReject} 
        isProcessing={isProcessing} 
      />
    </div>
  )
}

'use client'

import { StoreIcon, Loader2, Clock } from 'lucide-react'
import { useAdminVerifikasi } from './useAdminVerifikasi'
import { StoreSlideOver } from './StoreSlideOver'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

export default function AdminVerificationPage() {
  const { stores, isLoading, isProcessing, handleVerify, handleReject, selectedStore, setSelectedStore } = useAdminVerifikasi()

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>

  return (
    <div className="font-sans">
      <div className="mb-10">
        <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Verifikasi Produsen</h1>
        <p className="text-[#1A3626]/60 font-medium">Tinjau dan setujui pendaftaran produsen lokal baru dalam ekosistem AgriDirect.</p>
      </div>

      {stores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm text-center">
          <div className="w-24 h-24 bg-[#FAFAF8] rounded-full flex items-center justify-center mb-6 border border-[#EAE5D9]">
            <StoreIcon className="w-10 h-10 text-amber-600/50" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Antrean Kosong</h3>
          <p className="text-[#1A3626]/60 font-medium max-w-md leading-relaxed">Semua produsen lokal yang mendaftar telah melalui proses verifikasi.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Nama Usaha</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Pemilik</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Tgl Daftar</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5D9]">
                {stores.map(store => (
                  <tr 
                    key={store.id} 
                    onClick={() => setSelectedStore(store)}
                    className="hover:bg-[#F4EFE6]/30 transition-colors group cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#FAFAF8] flex items-center justify-center text-[#1A3626] font-serif font-bold text-xl shrink-0 border border-[#EAE5D9] group-hover:bg-[#1A3626] group-hover:text-[#F4EFE6] transition-colors">
                          {store.store_name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-[#1A3626] group-hover:text-amber-600 transition-colors">
                          {store.store_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-medium text-[#1A3626]/80">
                        {store.owner?.full_name || 'Tidak diketahui'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-medium text-[#1A3626]/60">
                        {format(new Date(store.created_at || new Date()), 'dd MMM yyyy', { locale: id })}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-50 text-amber-600 border border-amber-200/50 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                        <Clock className="w-3 h-3" /> Menunggu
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

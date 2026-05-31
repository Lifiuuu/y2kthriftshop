'use client'

import { CheckCircle2, XCircle, Store as StoreIcon, Loader2, MapPin, AlignLeft, Building2, Map } from 'lucide-react'
import { useAdminVerifikasi } from './useAdminVerifikasi'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  storeCard: 'bg-white rounded-[2rem] p-8 mb-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 transition-all duration-500 hover:shadow-xl hover:shadow-emerald-900/5 group relative overflow-hidden',
  storeCardInner: 'flex flex-col lg:flex-row justify-between gap-8 relative z-10',
  dataCol1: 'flex-1 lg:max-w-md',
  dataCol2: 'flex-1 bg-slate-50/50 p-6 rounded-3xl border border-slate-100 space-y-5',
  actionGroup: 'w-full lg:w-48 flex flex-col gap-3 shrink-0 justify-center',
  verifyBtn: 'w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[#0A4D26] hover:bg-[#07361A] text-white rounded-2xl font-bold shadow-lg shadow-emerald-900/20 active:scale-[0.97] transition-all duration-300 disabled:opacity-50 disabled:active:scale-100',
  rejectBtn: 'w-full flex items-center justify-center gap-2 py-3.5 px-4 border-2 border-slate-100 text-slate-500 hover:bg-red-50 hover:border-red-100 hover:text-red-600 rounded-2xl font-bold active:scale-[0.97] transition-all duration-300 disabled:opacity-50 disabled:active:scale-100',
  geoPill: 'inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50/80 text-indigo-700 rounded-xl text-xs font-bold font-mono tracking-tight border border-indigo-100/50',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminVerificationPage() {
  const { stores, isLoading, isProcessing, handleVerify, handleReject } = useAdminVerifikasi()

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-[var(--green-nature)]" /></div>

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Verifikasi Toko Pemasok</h1>
        <p className="text-slate-500 mt-2 text-lg">Tinjau dan setujui pendaftaran toko baru dalam ekosistem AgriDirect.</p>
      </div>

      {stores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm text-center">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <StoreIcon className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Antrean Kosong</h3>
          <p className="text-slate-500 max-w-md">Semua toko pemasok yang mendaftar telah melalui proses verifikasi.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {stores.map(store => (
            <div key={store.id} className={styles.storeCard}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              
              <div className={styles.storeCardInner}>
                
                {/* Column 1: Core Info */}
                <div className={styles.dataCol1}>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{store.store_name}</h3>
                    <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200/50 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">Menunggu</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-slate-400 mb-1">
                        <Building2 className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Alamat Fisik</span>
                      </div>
                      <p className="text-slate-700 font-medium leading-relaxed">{store.address}</p>
                    </div>
                  </div>
                </div>

                {/* Column 2: Metadata & Location */}
                <div className={styles.dataCol2}>
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                      <MapPin className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Titik Koordinat Spatial</span>
                    </div>
                    <div className={styles.geoPill}>
                      <Map className="w-3.5 h-3.5 opacity-50" />
                      {store.location_lat}, {store.location_long}
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                      <AlignLeft className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Deskripsi Usaha</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium bg-white p-4 rounded-xl border border-slate-100/50 shadow-sm">
                      {store.description || <span className="text-slate-400 italic">Tidak ada deskripsi yang diberikan.</span>}
                    </p>
                  </div>
                </div>

                {/* Column 3: Actions */}
                <div className={styles.actionGroup}>
                  <button 
                    onClick={() => handleVerify(store.id)} 
                    disabled={isProcessing === store.id} 
                    className={styles.verifyBtn}
                  >
                    {isProcessing === store.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Setujui</>}
                  </button>
                  <button 
                    onClick={() => handleReject(store.id)} 
                    disabled={isProcessing === store.id} 
                    className={styles.rejectBtn}
                  >
                    <XCircle className="w-5 h-5" /> Tolak
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

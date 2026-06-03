import { useEffect } from 'react'
import { Store } from '@/lib/api'
import { X, CheckCircle2, XCircle, MapPin, Building2, Map, Loader2, Image as ImageIcon } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface StoreSlideOverProps {
  store: Store | null
  onClose: () => void
  onVerify: (id: string) => void
  onReject: (id: string) => void
  isProcessing: string | null
}

export function StoreSlideOver({ store, onClose, onVerify, onReject, isProcessing }: StoreSlideOverProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])

  if (!store) return null

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[200] transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[210] flex flex-col transform transition-transform duration-300 ease-in-out translate-x-0 border-l border-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Detail Toko</h2>
          <button onClick={onClose} className="p-2 -mr-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-xl shadow-inner shrink-0">
                {store.store_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{store.store_name}</h3>
                <p className="text-xs text-slate-500">Didaftarkan pada {format(new Date(store.created_at || new Date()), 'dd MMM yyyy, HH:mm', { locale: id })}</p>
              </div>
            </div>
            <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
              <span className="flex h-2 w-2 mt-1.5 shrink-0 rounded-full bg-amber-500" />
              <div>
                <p className="text-sm font-bold text-amber-900">Menunggu Verifikasi</p>
                <p className="text-xs text-amber-700/80 mt-1">Tinjau data di bawah ini sebelum menyetujui.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Alamat Fisik
              </h4>
              <p className="text-sm text-slate-700 font-medium">{store.address}</p>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Titik Koordinat
              </h4>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50/80 text-indigo-700 rounded-lg text-xs font-bold font-mono tracking-tight border border-indigo-100/50">
                <Map className="w-3 h-3 opacity-50" />
                {store.location_lat}, {store.location_long}
              </div>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Foto Bukti Lahan / Usaha</h4>
              {store.proof_of_land_image ? (
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-200">
                  <a href={store.proof_of_land_image} target="_blank" rel="noreferrer">
                    <img src={store.proof_of_land_image} alt="Bukti Lahan" className="w-full h-48 object-cover hover:opacity-90 transition-opacity" />
                  </a>
                </div>
              ) : (
                <div className="mt-2 h-48 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                  <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                  <span className="text-sm">Tidak ada foto</span>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">QRIS Pembayaran</h4>
              {store.qris_image ? (
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-200">
                  <a href={store.qris_image} target="_blank" rel="noreferrer">
                    <img src={store.qris_image} alt="QRIS" className="w-full h-48 object-cover hover:opacity-90 transition-opacity" />
                  </a>
                </div>
              ) : (
                <div className="mt-2 h-48 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                  <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                  <span className="text-sm">Tidak ada QRIS</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Informasi Pembayaran</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Bank</p>
                  <p className="text-sm font-semibold text-slate-800">{store.bank_name || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">No. Rekening</p>
                  <p className="text-sm font-semibold text-slate-800">{store.account_number || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-500">Pemilik Rekening</p>
                  <p className="text-sm font-semibold text-slate-800">{store.account_owner || '-'}</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
          <button
            onClick={() => onReject(store.id)}
            disabled={isProcessing === store.id}
            className="flex-1 py-3 px-4 border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            <XCircle className="w-5 h-5" /> Tolak
          </button>
          <button
            onClick={() => onVerify(store.id)}
            disabled={isProcessing === store.id}
            className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            {isProcessing === store.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Setujui</>}
          </button>
        </div>

      </div>
    </>
  )
}

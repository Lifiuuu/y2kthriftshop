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
      <div className="fixed inset-0 bg-[#1A3626]/40 backdrop-blur-sm z-[200] transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[210] flex flex-col transform transition-transform duration-300 ease-in-out translate-x-0 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#EAE5D9] bg-[#FAFAF8]">
          <h2 className="text-xl font-serif font-bold text-[#1A3626]">Detail Produsen</h2>
          <button onClick={onClose} className="p-2 -mr-2 text-[#1A3626]/40 hover:text-amber-600 hover:bg-[#F4EFE6] rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-serif font-bold text-2xl shadow-sm shrink-0 border border-[#EAE5D9]">
                {store.store_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-serif font-bold text-[#1A3626] mb-1">{store.store_name}</h3>
                <p className="text-xs font-medium text-[#1A3626]/50">Didaftarkan pada {format(new Date(store.created_at || new Date()), 'dd MMM yyyy, HH:mm', { locale: id })}</p>
              </div>
            </div>
            <div className="mt-6 p-5 bg-amber-50 border border-amber-200/50 rounded-2xl flex items-start gap-4 shadow-sm">
              <span className="flex h-2.5 w-2.5 mt-1 shrink-0 rounded-full bg-amber-500 animate-pulse" />
              <div>
                <p className="text-sm font-bold text-amber-900 tracking-wide">Menunggu Verifikasi</p>
                <p className="text-xs font-medium text-amber-700/80 mt-1.5 leading-relaxed">Tinjau data di bawah ini sebelum menyetujui akses ke ekosistem AgriDirect.</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
              <h4 className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-600" /> Alamat Fisik
              </h4>
              <p className="text-sm text-[#1A3626] font-medium leading-relaxed">{store.address}</p>
            </div>

            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
              <h4 className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" /> Titik Koordinat
              </h4>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#1A3626] rounded-xl text-xs font-bold font-mono tracking-tight border border-[#EAE5D9] shadow-sm">
                <Map className="w-3.5 h-3.5 opacity-50" />
                {store.location_lat}, {store.location_long}
              </div>
            </div>

            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
              <h4 className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-4">Foto Bukti Lahan / Usaha</h4>
              {store.proof_of_land_image ? (
                <div className="mt-2 rounded-2xl overflow-hidden border border-[#EAE5D9] shadow-sm">
                  <a href={store.proof_of_land_image} target="_blank" rel="noreferrer">
                    <img src={store.proof_of_land_image} alt="Bukti Lahan" className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500" />
                  </a>
                </div>
              ) : (
                <div className="mt-2 h-48 rounded-2xl border-2 border-dashed border-[#EAE5D9] bg-white flex flex-col items-center justify-center text-[#1A3626]/40">
                  <ImageIcon className="w-10 h-10 mb-3 opacity-30" />
                  <span className="text-sm font-medium">Tidak ada foto</span>
                </div>
              )}
            </div>
            
<<<<<<< HEAD
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Informasi Pembayaran</h4>
              <div className="grid grid-cols-2 gap-4">
=======
            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
              <h4 className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-4">QRIS Pembayaran</h4>
              {store.qris_image ? (
                <div className="mt-2 rounded-2xl overflow-hidden border border-[#EAE5D9] shadow-sm bg-white p-2">
                  <a href={store.qris_image} target="_blank" rel="noreferrer">
                    <img src={store.qris_image} alt="QRIS" className="w-full h-48 object-contain hover:scale-105 transition-transform duration-500" />
                  </a>
                </div>
              ) : (
                <div className="mt-2 h-48 rounded-2xl border-2 border-dashed border-[#EAE5D9] bg-white flex flex-col items-center justify-center text-[#1A3626]/40">
                  <ImageIcon className="w-10 h-10 mb-3 opacity-30" />
                  <span className="text-sm font-medium">Tidak ada kode QRIS</span>
                </div>
              )}
            </div>

            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
              <h4 className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-4">Informasi Pembayaran</h4>
              <div className="grid grid-cols-2 gap-y-6 gap-x-4">
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Bank</p>
                  <p className="text-sm font-bold text-[#1A3626]">{store.bank_name || '-'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">No. Rekening</p>
                  <p className="text-sm font-bold font-mono text-[#1A3626]">{store.account_number || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Pemilik Rekening</p>
                  <p className="text-sm font-bold text-[#1A3626]">{store.account_owner || '-'}</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-[#EAE5D9] bg-white flex gap-4">
          <button
            onClick={() => onReject(store.id)}
            disabled={isProcessing === store.id}
            className="flex-1 py-4 px-4 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] hover:bg-red-50 hover:border-red-200 hover:text-red-600 rounded-full font-bold transition-all flex items-center justify-center gap-2"
          >
            <XCircle className="w-5 h-5" /> Tolak
          </button>
          <button
            onClick={() => onVerify(store.id)}
            disabled={isProcessing === store.id}
            className="flex-1 py-4 px-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] shadow-md rounded-full font-bold transition-all flex items-center justify-center gap-2"
          >
            {isProcessing === store.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Setujui</>}
          </button>
        </div>

      </div>
    </>
  )
}

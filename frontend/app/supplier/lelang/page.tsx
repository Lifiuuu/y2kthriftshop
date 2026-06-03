'use client'

import { Loader2, Handshake } from 'lucide-react'
import Link from 'next/link'
import { useSupplierLelang } from './useSupplierLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  rfqCard: 'bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(10,77,38,0.08)] transition-all duration-300',
  rfqNotes: 'bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-sm text-emerald-800 italic mt-3 mb-4',
  modalBox: 'modal max-w-md w-full bg-white/95 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-2xl',
  bidErrorBox: 'input-error bg-red-50 p-3 rounded-xl text-red-600 font-medium text-sm',
  modalFooter: 'flex gap-3 pt-6 border-t border-slate-100 mt-6',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierBiddingBoard() {
  const {
    board, store, isLoading,
    activeRfq, setActiveRfq,
    bidPrice, setBidPrice,
    bidNotes, setBidNotes,
    isSubmitting, bidError,
    openBidModal, submitBid,
  } = useSupplierLelang()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!store || !store.verified) {
    return (
      <div className="empty-state bg-white rounded-xl border border-amber-200">
        <div className="text-amber-500 mb-4"><Handshake className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Akses Papan Lelang Terkunci</h3>
        <p className="mt-2 text-gray-500 max-w-md">Toko Anda harus diverifikasi oleh admin sebelum dapat melihat dan berpartisipasi dalam lelang pengadaan pangan.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/supplier" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Papan Lelang</h1>
          <p className="text-gray-500 mt-1">Berikan penawaran terbaik Anda untuk memenuhi permintaan konsumen.</p>
        </div>
      </div>

      {board.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <div className="absolute inset-0 bg-slate-50/50"></div>
          <div className="relative z-10 flex flex-col items-center">
            {/* Radar Animation */}
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full"></div>
              <div className="absolute inset-2 border border-emerald-500/20 rounded-full"></div>
              <div className="absolute inset-6 border border-emerald-500/20 rounded-full bg-emerald-500/5"></div>
              <div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-emerald-500 to-transparent origin-left animate-radar-sweep z-0"></div>
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="bg-white p-3 rounded-full shadow-sm">
                  <Handshake className="w-8 h-8 text-emerald-500" />
                </div>
              </div>
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">Memindai Lelang...</h3>
            <p className="text-slate-500 max-w-sm">Sistem kami sedang mencari permintaan pengadaan di sekitar lokasi Anda. Notifikasi akan muncul jika ada kecocokan.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {board.map(item => (
            <div key={item.id} className={styles.rfqCard}>
              <div className="absolute top-0 right-0 p-4">
                <div className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                  Sisa Waktu: 2 Hari
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2">{item.category}</span>
              <h3 className="font-bold text-xl text-slate-800 pr-24 mb-4">{item.item_name}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Kebutuhan</p>
                  <p className="font-bold text-slate-800">{item.volume} unit</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Budget Maksimal</p>
                  <p className="font-bold text-[var(--amber-sun)]">Rp{Number(item.budget_limit).toLocaleString('id-ID')}</p>
                </div>
              </div>
              
              {item.notes && <div className={styles.rfqNotes}>"{item.notes}"</div>}
              
              <div className="mt-auto pt-2">
                <button onClick={() => openBidModal(item)} className="w-full py-3.5 bg-[var(--green-nature)] hover:bg-[#11733a] text-white font-bold rounded-2xl shadow-lg shadow-green-900/20 transition-all active:scale-95 flex items-center justify-center gap-2">
                  <Handshake className="w-5 h-5" /> Berikan Penawaran
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bid Submission Modal */}
      {activeRfq && (
        <div className="modal-overlay">
          <div className={styles.modalBox}>
            <h2 className="text-2xl font-black text-slate-800 mb-1">Ajukan Penawaran</h2>
            <p className="text-sm text-slate-500 mb-8 font-medium">Lelang: {activeRfq.item_name} ({activeRfq.volume} unit)</p>
            <form onSubmit={submitBid} className="space-y-6">
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700">Harga Penawaran / Satuan</label>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-inner">
                  <div className="text-center mb-6">
                    <span className="text-4xl font-black text-emerald-600">Rp{(bidPrice || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max={activeRfq.budget_limit} 
                    step="100"
                    className="w-full h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[var(--green-nature)]"
                    value={bidPrice || 0}
                    onChange={(e) => setBidPrice(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-3 font-semibold uppercase tracking-wider">
                    <span>Rp 100</span>
                    <span>Max: Rp {activeRfq.budget_limit.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="block mb-2 text-sm font-semibold text-slate-700">Pesan untuk Konsumen (Opsional)</label>
                <textarea className="w-full min-h-[100px] px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none" placeholder="Beri tahu konsumen keunggulan produk Anda..."
                  value={bidNotes} onChange={(e) => setBidNotes(e.target.value)} />
              </div>
              {bidError && <p className={styles.bidErrorBox}>{bidError}</p>}
              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setActiveRfq(null)} className="flex-1 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold transition-colors" disabled={isSubmitting}>Batal</button>
                <button type="submit" className="flex-1 py-3.5 rounded-2xl bg-[var(--green-nature)] hover:bg-[#11733a] text-white font-bold shadow-lg shadow-green-900/20 transition-all active:scale-95 flex items-center justify-center" disabled={isSubmitting || !bidPrice}>
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Kirim Tawaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

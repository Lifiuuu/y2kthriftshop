'use client'

import { Loader2, Handshake, ArrowLeft, CheckCircle2, Filter, FileText } from 'lucide-react'
import Link from 'next/link'
import { useSupplierLelang, STATUS_OPTIONS } from './useSupplierLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  rfqCard: 'bg-white rounded-3xl p-6 border border-[#EAE5D9] shadow-sm flex flex-col relative overflow-hidden group hover:shadow-xl hover:border-amber-200 transition-all duration-300',
  rfqNotes: 'bg-[#FAFAF8] p-4 rounded-xl border border-[#EAE5D9] text-sm text-[#1A3626]/70 font-medium italic mt-4 mb-6',
  modalBox: 'modal max-w-md w-full bg-white rounded-3xl border border-[#EAE5D9] p-6 md:p-8 shadow-2xl',
  bidErrorBox: 'input-error bg-red-50 p-4 rounded-xl text-red-600 font-bold text-sm shadow-sm',
  modalFooter: 'flex gap-3 pt-6 border-t border-[#EAE5D9] mt-8',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierBiddingBoard() {
  const {
    board, filteredBoard, store, isLoading,
    activeRfq, setActiveRfq,
    bidPrice, setBidPrice,
    bidNotes, setBidNotes,
    isSubmitting, bidError,
    openBidModal, submitBid,
    submittedRequestIds,
    categoryFilter, setCategoryFilter,
    statusFilter, setStatusFilter,
    categories,
  } = useSupplierLelang()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  if (!store || !store.verified) {
    return (
      <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6 border border-amber-100">
          <Handshake className="w-8 h-8 text-amber-600" />
        </div>
        <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Bursa Lelang Terkunci</h3>
        <p className="mt-3 text-[#1A3626]/60 font-medium text-sm max-w-md leading-relaxed">Verifikasi profil usaha Anda diperlukan untuk mengakses permintaan pengadaan komoditas dari mitra bisnis.</p>
      </div>
    )
  }

  return (
    <div className="font-sans space-y-10">
      <div className="flex items-center gap-4">
        <Link href="/supplier/dashboard" className="p-3 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Bursa Lelang Komoditas</h1>
          <p className="text-[#1A3626]/60 mt-1 font-medium text-sm">Ajukan penawaran terbaik untuk memenangkan kontrak pengadaan hasil bumi.</p>
        </div>
      </div>

      {/* ── Filter Bar ──────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#EAE5D9] rounded-2xl px-6 py-4 flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm">
        <div className="flex items-center gap-2 text-[#1A3626]/50 font-bold text-sm shrink-0">
          <Filter className="w-4 h-4" /> Filter:
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="border border-[#EAE5D9] rounded-full px-4 py-2 text-sm text-[#1A3626] font-medium bg-[#FAFAF8] focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none cursor-pointer hover:border-amber-400 transition-colors"
          >
            {categories.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Status filter toggle */}
          <div className="flex gap-1 bg-[#FAFAF8] border border-[#EAE5D9] rounded-full p-1">
            {STATUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${statusFilter === opt.value
                  ? 'bg-[#1A3626] text-[#F4EFE6] shadow-sm'
                  : 'text-[#1A3626]/50 hover:text-[#1A3626]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Clear filters */}
          {(categoryFilter || statusFilter !== 'all') && (
            <button
              onClick={() => { setCategoryFilter(''); setStatusFilter('all') }}
              className="px-4 py-2 rounded-full text-xs font-bold text-amber-600 hover:bg-amber-50 border border-amber-200 transition-all"
            >
              ✕ Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* ── Section: Bursa Penawaran ────────────────────────────────────────── */}
      {filteredBoard.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-16 text-center border border-[#EAE5D9] shadow-sm relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <div className="absolute inset-0 bg-[#FAFAF8] opacity-50"></div>
          <div className="relative z-10 flex flex-col items-center">
            {/* Radar Animation */}
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-2 border-amber-500/20 rounded-full"></div>
              <div className="absolute inset-2 border border-amber-500/20 rounded-full"></div>
              <div className="absolute inset-6 border border-amber-500/20 rounded-full bg-amber-500/5"></div>
              <div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-amber-500 to-transparent origin-left animate-[spin_3s_linear_infinite] z-0"></div>
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="bg-white p-4 rounded-full shadow-md border border-[#EAE5D9]">
                  <Handshake className="w-8 h-8 text-amber-600" />
                </div>
              </div>
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#1A3626] mb-3">Memindai Permintaan...</h3>
            <p className="text-[#1A3626]/60 max-w-sm font-medium leading-relaxed">Sistem kami memantau permintaan komoditas secara real-time. Peluang baru akan otomatis muncul di sini.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBoard.map(item => {
            const deadlineDate = new Date(item.deadline)
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const diffTime = deadlineDate.getTime() - today.getTime()
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            
            let deadlineText = ""
            if (diffDays > 0) {
              deadlineText = `Sisa ${diffDays} Hari`
            } else if (diffDays === 0) {
              deadlineText = "Hari ini"
            } else {
              deadlineText = "Berakhir"
            }

            return (
              <div key={item.id} className={styles.rfqCard}>
              <div className="flex justify-between items-start gap-3 mb-2">
                <span className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mt-1">{item.category}</span>
                <div className="shrink-0 flex flex-col gap-2 items-end">
                  {submittedRequestIds.includes(item.id) ? (
                    <div className="bg-green-100 text-green-700 border border-green-200 text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm uppercase tracking-widest">
                      <CheckCircle2 className="w-3 h-3" />
                      Sudah Ditawar
                    </div>
                  ) : (
                    <div className="bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm uppercase tracking-widest">
                      {diffDays > 0 && <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>}
                      {deadlineText}
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-serif font-bold text-xl text-[#1A3626] mb-4 leading-snug">{item.item_name}</h3>
              
              <div className="flex flex-col gap-2 mb-2 bg-[#FAFAF8] p-4 rounded-xl border border-[#EAE5D9]">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest">Kebutuhan</p>
                  <p className="font-bold text-[#1A3626] text-base">{item.volume} <span className="text-xs font-medium text-[#1A3626]/60">unit</span></p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest">Anggaran</p>
                  <p className="font-serif font-bold text-amber-600 text-base whitespace-nowrap">{formatRupiah(Number(item.budget_limit))}</p>
                </div>
              </div>
              
              {item.notes && (
                <div className="mt-2 mb-4 bg-[#F4EFE6]/50 p-4 rounded-xl border border-[#EAE5D9] text-xs text-[#1A3626]/80 flex-1">
                  <span className="font-bold text-[#1A3626]/50 uppercase tracking-widest text-[10px] flex items-center gap-1.5 mb-1.5">
                    <FileText className="w-3 h-3" /> Catatan Tambahan
                  </span>
                  <p className="leading-relaxed">{item.notes}</p>
                </div>
              )}
              
              <div className="mt-auto pt-4">
                {submittedRequestIds.includes(item.id) ? (
                  <div className="w-full py-4 bg-gray-100 text-gray-500 border border-gray-300 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                    ✓ Penawaran Terkirim
                  </div>
                ) : (
                  <button
                    onClick={() => openBidModal(item)}
                    className="w-full py-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Handshake className="w-5 h-5" /> Ajukan Penawaran
                  </button>
                )}
              </div>
            </div>
            )
          })}
        </div>
      )}

      {/* ── Modal: Kirim Penawaran ──────────────────────────────────────────── */}
      {activeRfq && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={styles.modalBox}>
            <h2 className="text-2xl font-serif font-bold text-[#1A3626] mb-2">Penawaran Harga</h2>
            <p className="text-sm text-[#1A3626]/60 mb-8 font-medium">Bursa: <span className="font-bold text-[#1A3626]">{activeRfq.item_name}</span> ({activeRfq.volume} unit)</p>
            <form onSubmit={submitBid} className="space-y-8">
              <div>
                <label className="block mb-3 text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest">Harga Jual per Satuan</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <span className="text-[#1A3626]/60 font-bold font-serif text-lg">Rp</span>
                  </div>
                  <input 
                    type="number" 
                    min="100" 
                    max={activeRfq.budget_limit / activeRfq.volume} 
                    className="w-full pl-14 pr-5 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl focus:outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all text-xl font-serif font-bold text-[#1A3626] placeholder:text-[#1A3626]/30"
                    placeholder="Masukkan harga penawaran Anda..."
                    value={bidPrice || ''}
                    onChange={(e) => setBidPrice(Number(e.target.value))}
                  />
                </div>
                <div className="flex justify-end text-[10px] text-[#1A3626]/50 mt-2.5 font-bold uppercase tracking-widest">
                  <span>Max: {formatRupiah(activeRfq.budget_limit / activeRfq.volume)} / unit</span>
                </div>
              </div>
              <div>
                <label className="block mb-3 text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest">Catatan Penawaran (Opsional)</label>
                <textarea className="w-full min-h-[120px] px-5 py-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none resize-none" placeholder="Deskripsikan keunggulan kualitas komoditas, kesiapan stok, atau layanan pengiriman Anda..."
                  value={bidNotes} onChange={(e) => setBidNotes(e.target.value)} />
              </div>
              {bidError && <p className={styles.bidErrorBox}>{bidError}</p>}
              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setActiveRfq(null)} className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold transition-colors" disabled={isSubmitting}>Batalkan</button>
                <button type="submit" className="flex-1 py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md transition-all active:scale-95 flex items-center justify-center" disabled={isSubmitting || !bidPrice}>
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Kirim Penawaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

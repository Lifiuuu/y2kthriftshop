'use client'

import { Loader2, Plus, Clock, FileText, Navigation, CheckCircle, Filter } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useConsumerLelang, STATUS_OPTIONS } from './useConsumerLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  requestCard: 'bg-white p-5 border border-[#EAE5D9] shadow-sm rounded-3xl mb-0 hover:shadow-xl transition-all flex flex-col h-full',
  requestMeta: 'grid grid-cols-2 gap-4 py-4 border-y border-[#EAE5D9] mb-4 bg-[#FAFAF8] rounded-2xl px-5 mt-4 flex-1',
  evalTable: 'w-full text-left border-collapse',
  evalThead: 'bg-[#1A3626] text-[#F4EFE6] text-xs uppercase tracking-widest border-y border-[#2A4A38] font-bold',
  evalRow: 'border-b border-[#EAE5D9] hover:bg-[#FAFAF8] transition-colors',
  modalBox: 'modal max-h-[90vh] overflow-y-auto max-w-5xl w-full bg-white border border-[#EAE5D9] !p-8 !rounded-[2rem] shadow-2xl',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Delivery Address Modal ────────────────────────────────────────────────────
// Lightweight modal to collect delivery address before accepting a bid

function AcceptBidModal({
  bidId,
  rfqId,
  storeName,
  totalCost,
  onConfirm,
  onClose,
  isAccepting,
}: {
  bidId: string
  rfqId: string
  storeName: string
  totalCost: number
  onConfirm: (bidId: string, rfqId: string, address: string) => void
  onClose: () => void
  isAccepting: string | null
}) {
  const [address, setAddress] = useState('')

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="max-h-[90vh] overflow-y-auto max-w-md w-full bg-white border border-[#EAE5D9] p-8 rounded-[2rem] shadow-2xl">
        <div className="flex justify-between items-start mb-6 pb-5 border-b border-[#EAE5D9]">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Terima Tawaran</h2>
            <p className="text-sm text-[#1A3626]/60 mt-1 font-medium">{storeName}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/40 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 mb-5 space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-amber-700/70">Total Harga</span>
            <span className="font-serif font-bold text-[#1A3626]">{formatRupiah(totalCost)}</span>
          </div>
          <div className="flex justify-between border-t border-amber-100 pt-3">
            <span className="text-sm font-bold text-amber-700">DP 50% via Xendit</span>
            <span className="font-serif font-bold text-amber-600 text-lg">{formatRupiah(totalCost * 0.5)}</span>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest mb-2">
            Alamat Pengiriman <span className="text-red-500">*</span>
          </label>
          <textarea
            value={address}
            onChange={e => setAddress(e.target.value)}
            rows={3}
            placeholder="Masukkan alamat lengkap pengiriman..."
            className="w-full border border-[#EAE5D9] rounded-2xl px-4 py-3 text-sm text-[#1A3626] focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
          />
        </div>

        <p className="text-xs text-[#1A3626]/50 mb-5 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl p-3">
          Setelah menerima tawaran, Anda akan diarahkan ke halaman <strong>Pesanan Lelang</strong> untuk menyelesaikan pembayaran DP 50% via Xendit.
        </p>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold transition-colors">
            Batal
          </button>
          <button
            onClick={() => { if (address.trim()) onConfirm(bidId, rfqId, address.trim()) }}
            disabled={!address.trim() || isAccepting === bidId}
            className="flex-1 py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none flex items-center justify-center gap-2"
          >
            {isAccepting === bidId ? <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</> : 'Terima & Bayar DP'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerBiddingPage() {
  const {
    filteredRequests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval,
    acceptBid,
    categoryFilter, setCategoryFilter,
    statusFilter, setStatusFilter,
    categories,
  } = useConsumerLelang()

  // State for the accept bid modal (address collection)
  const [acceptModal, setAcceptModal] = useState<{
    bidId: string; rfqId: string; storeName: string; totalCost: number
  } | null>(null)

  const handleAcceptConfirm = async (bidId: string, rfqId: string, address: string) => {
    const order = await acceptBid(bidId, rfqId, address)
    setAcceptModal(null)
    if (order) {
      window.location.href = '/dashboard/pesanan'
    }
  }

  return (
    <div className="font-sans">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-amber-600/30 rounded-full translate-y-1/2 blur-3xl pointer-events-none" />

        <div className="relative z-10 text-[#F4EFE6]">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard" className="p-2 bg-[#F4EFE6]/10 rounded-full text-[#F4EFE6] hover:bg-[#F4EFE6]/20 transition-colors shrink-0 backdrop-blur-sm border border-[#F4EFE6]/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-amber-500/30 backdrop-blur-md">
              <Navigation className="w-3.5 h-3.5" /> Pemasok Jarak Jauh
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-3">Bursa Lelang Komoditas</h1>
          <p className="text-[#F4EFE6]/70 font-medium max-w-md">Buat permintaan lelang baru dan bandingkan tawaran terbaik dari berbagai produsen sekitar Anda.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="bg-[#F4EFE6] text-[#1A3626] rounded-full shadow-lg hover:-translate-y-1 hover:shadow-xl hover:bg-amber-600 hover:text-[#F4EFE6] transition-all font-bold px-8 py-4 text-sm tracking-wide relative z-10 flex items-center gap-2 border border-[#EAE5D9]">
          <Plus className="w-5 h-5" /> Buat Lelang Baru
        </Link>
      </div>

      {/* Tasks 5.7–5.8: Filter Bar ─────────────────────────────────────────── */}
      <div className="bg-white border border-[#EAE5D9] rounded-2xl px-6 py-4 mb-8 flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm">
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

      {/* ── Content ──────────────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-[2rem] p-12 text-center flex flex-col items-center justify-center min-h-[40vh] shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <FileText className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Tidak ada lelang ditemukan</h3>
          <p className="mt-3 mb-8 max-w-md mx-auto text-[#1A3626]/60 text-sm leading-relaxed">
            {categoryFilter || statusFilter !== 'all'
              ? 'Tidak ada lelang yang cocok dengan filter ini. Coba ubah filter atau reset.'
              : 'Anda belum pernah membuat permintaan lelang. Gunakan fitur ini untuk pengadaan skala besar.'}
          </p>
          <Link href="/dashboard/lelang/buat" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md">Mulai Buat Lelang</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map(req => {
            const isClosed = req.status === 'closed'
            const deadlineDate = new Date(req.deadline)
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
              <div key={req.id} className={styles.requestCard}>
                <div className="flex flex-col justify-between items-start mb-2 gap-4">
                  <div>
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase mb-3 ${isClosed ? 'bg-gray-100 text-gray-600 border border-gray-300' : 'bg-[#1A3626]/10 text-[#1A3626] border border-[#1A3626]/20'}`}>
                      {isClosed ? 'Lelang Ditutup' : 'Lelang Terbuka'}
                    </span>
                    <h3 className="font-serif font-bold text-xl text-[#1A3626] line-clamp-2">{req.item_name}</h3>
                  </div>
                  <div className="text-left w-full bg-[#F4EFE6] px-5 py-3 rounded-2xl border border-[#EAE5D9] shadow-sm mt-1">
                    <div className="text-[10px] text-[#1A3626]/50 font-bold uppercase tracking-widest mb-1">Batas Anggaran</div>
                    <div className="text-amber-600 font-serif font-bold text-2xl leading-none mb-1">{formatRupiah(req.budget_limit)}</div>
                    <div className="text-[10px] text-[#1A3626]/40 font-medium">per satuan / unit</div>
                  </div>
                </div>

                <div className={styles.requestMeta}>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Volume</p><p className="font-serif font-bold text-base text-[#1A3626]">{req.volume}</p></div>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Komoditas</p><p className="font-serif font-bold text-base text-[#1A3626] capitalize truncate">{req.category}</p></div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Batas Akhir</p>
                    <p className={`font-serif font-bold text-base flex items-center gap-1.5 ${diffDays < 3 && !isClosed ? 'text-red-600' : 'text-[#1A3626]'}`}>
                      <Clock className={`w-3.5 h-3.5 ${diffDays < 3 && !isClosed ? 'text-red-500' : 'text-amber-500'}`} /> 
                      {deadlineText}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Penawaran Masuk</p>
                    <p className="font-serif font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg inline-block text-base">{req.bids_count || 0}</p>
                  </div>
                </div>

                <div className="flex justify-center mt-auto">
                  {isClosed ? (
                    <div className="flex flex-col items-center gap-2 w-full">
                      <span className="flex items-center justify-center gap-1.5 px-4 py-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-full text-[10px] font-bold uppercase tracking-wider w-full">
                        <CheckCircle className="w-3.5 h-3.5 text-gray-400" /> Tawaran Diterima
                      </span>
                      <Link
                        href="/dashboard/pesanan"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full text-xs font-bold shadow transition-all active:scale-95 w-full"
                      >
                        Lihat di Halaman Pesanan →
                      </Link>
                    </div>
                  ) : (
                    <button
                      onClick={() => openEval(req.id)}
                      disabled={(req.bids_count || 0) === 0}
                      className="w-full bg-[#1A3626] text-[#F4EFE6] rounded-full shadow-md hover:-translate-y-0.5 hover:bg-amber-600 transition-all font-bold px-4 py-3 text-sm tracking-wide disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
                    >
                      Bandingkan {(req.bids_count || 0) > 0 ? req.bids_count : ''} Penawaran
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Bid Evaluation Modal ────────────────────────────────────────────── */}
      {evalRequestId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={styles.modalBox}>
            <div className="flex justify-between items-center mb-8 border-b border-[#EAE5D9] pb-6">
              <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Bandingkan Penawaran</h2>
              <button onClick={() => setEvalRequestId(null)} className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/50 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {isEvalLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
            ) : evalBids.length === 0 ? (
              <div className="text-center py-12">
                <p className="font-serif text-lg text-[#1A3626]">Belum ada penawaran untuk lelang ini.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#EAE5D9]">
                <table className={styles.evalTable}>
                  <thead>
                    <tr className={styles.evalThead}>
                      <th className="py-4 px-5 font-bold">Produsen</th>
                      <th className="py-4 px-5 font-bold">Jarak Logistik</th>
                      <th className="py-4 px-5 font-bold">Harga / Unit</th>
                      <th className="py-4 px-5 font-bold">Estimasi Total</th>
                      <th className="py-4 px-5 font-bold">Catatan Tambahan</th>
                      <th className="py-4 px-5 font-bold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evalBids.map(bid => (
                      <tr key={bid.id} className={styles.evalRow}>
                        <td className="py-5 px-5 font-serif font-bold text-[#1A3626] text-lg">{bid.store_name}</td>
                        <td className="py-5 px-5"><span className="bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] font-bold text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-amber-500" /> {bid.distance_km ? Number(bid.distance_km).toFixed(1) : '?'} km</span></td>
                        <td className="py-5 px-5 font-serif font-bold text-[#1A3626] text-lg">{formatRupiah(bid.bid_price)}</td>
                        <td className="py-5 px-5 font-serif font-bold text-amber-600 text-xl">{formatRupiah(bid.total_cost)}</td>
                        <td className="py-5 px-5 text-sm font-medium text-[#1A3626]/80 whitespace-pre-line">{bid.notes || '-'}</td>
                        <td className="py-5 px-5 text-right">
                          <button
                            onClick={() => {
                              setEvalRequestId(null)
                              setAcceptModal({
                                bidId: bid.id,
                                rfqId: evalRequestId!,
                                storeName: bid.store_name,
                                totalCost: bid.total_cost,
                              })
                            }}
                            disabled={isAccepting === bid.id}
                            className="bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 shadow-md hover:-translate-y-0.5 transition-all font-bold text-sm tracking-wide rounded-full px-6 py-3 disabled:opacity-50"
                          >
                            {isAccepting === bid.id ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Terima Tawaran'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Accept Bid Modal (address collection) ──────────────────────────── */}
      {acceptModal && (
        <AcceptBidModal
          bidId={acceptModal.bidId}
          rfqId={acceptModal.rfqId}
          storeName={acceptModal.storeName}
          totalCost={acceptModal.totalCost}
          onConfirm={handleAcceptConfirm}
          onClose={() => setAcceptModal(null)}
          isAccepting={isAccepting}
        />
      )}
    </div>
  )
}

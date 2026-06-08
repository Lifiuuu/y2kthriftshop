'use client'

import { Loader2, Plus, Clock, FileText, Navigation } from 'lucide-react'
import Link from 'next/link'
import { useConsumerLelang } from './useConsumerLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  requestCard: 'bg-white p-6 border border-[#EAE5D9] shadow-sm rounded-3xl mb-6 hover:shadow-xl transition-all',
  requestMeta: 'grid grid-cols-2 md:grid-cols-4 gap-6 py-5 border-y border-[#EAE5D9] mb-6 bg-[#FAFAF8] rounded-2xl px-6 mt-4',
  evalTable: 'w-full text-left border-collapse',
  evalThead: 'bg-[#1A3626] text-[#F4EFE6] text-xs uppercase tracking-widest border-y border-[#2A4A38] font-bold',
  evalRow: 'border-b border-[#EAE5D9] hover:bg-[#FAFAF8] transition-colors',
  modalBox: 'modal max-h-[90vh] overflow-y-auto max-w-5xl w-full bg-white border border-[#EAE5D9] !p-8 !rounded-[2rem] shadow-2xl',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerBiddingPage() {
  const {
    requests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval, acceptBid,
  } = useConsumerLelang()

  return (
    <div className="font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-amber-600/30 rounded-full translate-y-1/2 blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 text-[#F4EFE6]">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard" className="p-2 bg-[#F4EFE6]/10 rounded-full text-[#F4EFE6] hover:bg-[#F4EFE6]/20 transition-colors shrink-0 backdrop-blur-sm border border-[#F4EFE6]/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-amber-500/30 backdrop-blur-md">
              <Navigation className="w-3.5 h-3.5" /> Pemasok Jarak Jauh
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-3">Kelola Lelang</h1>
          <p className="text-[#F4EFE6]/70 font-medium max-w-md">Buat lelang baru atau bandingkan tawaran harga terbaik dari berbagai produsen.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="bg-[#F4EFE6] text-[#1A3626] rounded-full shadow-lg hover:-translate-y-1 hover:shadow-xl hover:bg-amber-600 hover:text-[#F4EFE6] transition-all font-bold px-8 py-4 text-sm tracking-wide relative z-10 flex items-center gap-2 border border-[#EAE5D9]">
          <Plus className="w-5 h-5" /> Buat Lelang Baru
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-[2rem] p-12 text-center flex flex-col items-center justify-center min-h-[40vh] shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <FileText className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Belum ada lelang aktif</h3>
          <p className="mt-3 mb-8 max-w-md mx-auto text-[#1A3626]/60 text-sm leading-relaxed">Anda belum pernah membuat permintaan lelang komoditas. Gunakan fitur ini untuk pengadaan dalam skala besar.</p>
          <Link href="/dashboard/lelang/buat" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md">Mulai Buat Lelang</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map(req => (
            <div key={req.id} className={styles.requestCard}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase mb-3 ${req.status === 'open' ? 'bg-[#1A3626]/10 text-[#1A3626] border border-[#1A3626]/20' : 'bg-[#FAFAF8] text-[#1A3626]/50 border border-[#EAE5D9]'}`}>
                    {req.status === 'open' ? 'Lelang Terbuka' : 'Ditutup'}
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-[#1A3626]">{req.item_name}</h3>
                </div>
                <div className="text-left md:text-right bg-[#F4EFE6] px-6 py-4 rounded-2xl border border-[#EAE5D9] shadow-sm">
                  <div className="text-[10px] text-[#1A3626]/50 font-bold uppercase tracking-widest mb-1">Batas Anggaran</div>
                  <div className="text-amber-600 font-serif font-bold text-3xl leading-none mb-1">Rp{req.budget_limit.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div>
                  <div className="text-xs text-[#1A3626]/40 font-medium">per satuan / unit</div>
                </div>
              </div>
              <div className={styles.requestMeta}>
                <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Volume</p><p className="font-serif font-bold text-lg text-[#1A3626]">{req.volume} unit</p></div>
                <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Komoditas</p><p className="font-serif font-bold text-lg text-[#1A3626] capitalize">{req.category}</p></div>
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Batas Akhir</p>
                  <p className="font-serif font-bold text-lg text-[#1A3626] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" /> {new Date(req.deadline).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Penawaran Masuk</p>
                  <p className="font-serif font-bold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg inline-block text-lg">{req.bids_count} produsen</p>
                </div>
              </div>
              <div className="flex justify-end mt-2">
                <button onClick={() => openEval(req.id)} disabled={req.bids_count === 0} className="bg-[#1A3626] text-[#F4EFE6] rounded-full shadow-md hover:-translate-y-0.5 hover:bg-amber-600 transition-all font-bold px-8 py-3.5 text-sm tracking-wide disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none">
                  {req.status === 'open' ? 'Bandingkan Penawaran' : 'Lihat Hasil Evaluasi'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bid Evaluation Modal */}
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
                        <td className="py-5 px-5 font-serif font-bold text-[#1A3626] text-lg">Rp{bid.bid_price.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</td>
                        <td className="py-5 px-5 font-serif font-bold text-amber-600 text-xl">Rp{bid.total_cost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</td>
                        <td className="py-5 px-5 text-sm font-medium text-[#1A3626]/60 max-w-[200px] truncate" title={bid.notes}>{bid.notes || '-'}</td>
                        <td className="py-5 px-5 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <select 
                              id={`pay-${bid.id}`} 
                              className="px-4 py-2.5 text-sm border border-[#EAE5D9] rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none font-bold text-[#1A3626] bg-[#FAFAF8]"
                              disabled={isAccepting === bid.id}
                            >
                              <option value="va">Transfer Bank (VA)</option>
                              <option value="qris">E-Wallet (QRIS)</option>
                            </select>
                            <button 
                              onClick={() => acceptBid(bid.id, (document.getElementById(`pay-${bid.id}`) as HTMLSelectElement).value as 'va' | 'qris')} 
                              disabled={isAccepting === bid.id} 
                              className="bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 shadow-md hover:-translate-y-0.5 transition-all font-bold text-sm tracking-wide rounded-full px-6 py-3 disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
                            >
                              {isAccepting === bid.id ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Terima Tawaran'}
                            </button>
                          </div>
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
    </div>
  )
}

'use client'

import { Loader2, Plus, Clock, FileText, Navigation } from 'lucide-react'
import Link from 'next/link'
import { useConsumerLelang } from './useConsumerLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  requestCard: 'glass-panel p-6 border-0 shadow-sm rounded-3xl mb-6',
  requestMeta: 'grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y border-gray-100 mb-6 bg-gray-50/50 rounded-2xl px-6 mt-4',
  evalTable: 'w-full text-left border-collapse',
  evalThead: 'bg-emerald-50 text-emerald-800 text-sm border-y border-emerald-100 font-bold',
  evalRow: 'border-b border-gray-100 hover:bg-gray-50/50 transition-colors',
  modalBox: 'modal max-h-[90vh] overflow-y-auto max-w-5xl w-full !p-8 !rounded-[2rem]',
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
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-emerald-50 relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-100/40 to-transparent rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-gradient-to-tr from-amber-100/30 to-transparent rounded-full translate-y-1/2 pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-3">
            <Link href="/dashboard" className="p-2 bg-emerald-50 rounded-full text-emerald-600 hover:bg-emerald-100 transition-colors shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
              <Navigation className="w-3 h-3" /> Area Pemasok Jarak Jauh
            </div>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Kelola Lelang</h1>
          <p className="text-slate-500 mt-2 font-medium">Buat lelang baru atau bandingkan harga terbaik dari berbagai pemasok.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="btn bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-xl transition-all font-bold px-8 py-4 text-base relative z-10">
          <Plus className="w-5 h-5 mr-2" /> Buat Lelang Baru
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
      ) : requests.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><FileText className="w-16 h-16 opacity-50 mx-auto" /></div>
          <h3 className="text-lg font-bold">Belum ada lelang</h3>
          <p className="mt-2 mb-4 max-w-md mx-auto">Anda belum pernah membuat permintaan lelang. Gunakan fitur ini untuk pengadaan skala besar.</p>
          <Link href="/dashboard/lelang/buat" className="btn btn-outline">Mulai Buat Lelang</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req.id} className={styles.requestCard}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                <div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold tracking-wide uppercase mb-3 ${req.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                    {req.status === 'open' ? 'Terbuka' : 'Ditutup'}
                  </span>
                  <h3 className="font-extrabold text-xl text-slate-900">{req.item_name}</h3>
                </div>
                <div className="text-left md:text-right bg-amber-50 px-5 py-3 rounded-2xl border border-amber-100/50 shadow-sm">
                  <div className="text-xs text-amber-700/70 font-bold uppercase tracking-wider mb-1">Budget Maksimal</div>
                  <div className="text-amber-600 font-black text-2xl">Rp{req.budget_limit.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</div>
                  <div className="text-xs text-amber-700 font-medium">per satuan / unit</div>
                </div>
              </div>
              <div className={styles.requestMeta}>
                <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Volume</p><p className="font-extrabold text-slate-800">{req.volume} unit</p></div>
                <div><p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Kategori</p><p className="font-extrabold text-slate-800 capitalize">{req.category}</p></div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Batas Akhir</p>
                  <p className="font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-500" /> {new Date(req.deadline).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Penawaran Masuk</p>
                  <p className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">{req.bids_count} pemasok</p>
                </div>
              </div>
              <div className="flex justify-end">
                <button onClick={() => openEval(req.id)} disabled={req.bids_count === 0} className="btn bg-emerald-600 text-white rounded-xl shadow-md hover:-translate-y-0.5 transition-all font-bold px-6 py-2.5 disabled:opacity-50 disabled:transform-none">
                  {req.status === 'open' ? 'Bandingkan Penawaran' : 'Lihat Hasil Evaluasi'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bid Evaluation Modal */}
      {evalRequestId && (
        <div className="modal-overlay">
          <div className={styles.modalBox}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Bandingkan Penawaran</h2>
              <button onClick={() => setEvalRequestId(null)} className="btn btn-ghost btn-sm">Tutup</button>
            </div>
            {isEvalLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
            ) : evalBids.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Belum ada penawaran untuk lelang ini.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className={styles.evalTable}>
                  <thead>
                    <tr className={styles.evalThead}>
                      <th className="py-3 px-4 font-semibold">Pemasok</th>
                      <th className="py-3 px-4 font-semibold">Jarak Pengiriman</th>
                      <th className="py-3 px-4 font-semibold">Harga Tawaran/Unit</th>
                      <th className="py-3 px-4 font-semibold">Estimasi Total + Ongkir</th>
                      <th className="py-3 px-4 font-semibold">Catatan</th>
                      <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evalBids.map(bid => (
                      <tr key={bid.id} className={styles.evalRow}>
                        <td className="py-5 px-5 font-extrabold text-slate-800">{bid.store_name}</td>
                        <td className="py-5 px-5"><span className="distance-badge bg-emerald-50 text-emerald-700 border-0 font-bold px-3 py-1 shadow-sm"><Navigation className="w-4 h-4 text-emerald-500" /> {bid.distance_km ? Number(bid.distance_km).toFixed(1) : '?'} km</span></td>
                        <td className="py-5 px-5 font-black text-amber-500">Rp{bid.bid_price.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</td>
                        <td className="py-5 px-5 font-black text-emerald-600 text-lg">Rp{bid.total_cost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</td>
                        <td className="py-5 px-5 text-sm font-medium text-slate-500 max-w-[200px] truncate" title={bid.notes}>{bid.notes || '-'}</td>
                        <td className="py-5 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <select 
                              id={`pay-${bid.id}`} 
                              className="px-3 py-2 text-sm border border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium text-slate-700 bg-white"
                              disabled={isAccepting === bid.id}
                            >
                              <option value="va">Transfer Bank (VA)</option>
                              <option value="qris">QRIS</option>
                            </select>
                            <button 
                              onClick={() => acceptBid(bid.id, (document.getElementById(`pay-${bid.id}`) as HTMLSelectElement).value as 'va' | 'qris')} 
                              disabled={isAccepting === bid.id} 
                              className="btn bg-emerald-600 text-white shadow-md hover:-translate-y-0.5 transition-all font-bold rounded-xl px-5 py-2 disabled:opacity-50 disabled:transform-none"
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

'use client'

import { useState, useEffect } from 'react'
import { api, RFQ, BidComparison } from '@/lib/api'
import { Loader2, Plus, Clock, FileText, CheckCircle2, Navigation } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function ConsumerBiddingPage() {
  const router = useRouter()
  const [requests, setRequests] = useState<RFQ[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Bid evaluation modal
  const [evalRequestId, setEvalRequestId] = useState<string | null>(null)
  const [evalBids, setEvalBids] = useState<BidComparison[]>([])
  const [isEvalLoading, setIsEvalLoading] = useState(false)
  const [isAccepting, setIsAccepting] = useState<string | null>(null)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const res = await api.bidding.myRequests()
      setRequests(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openEval = async (reqId: string) => {
    setEvalRequestId(reqId)
    setIsEvalLoading(true)
    try {
      const res = await api.bidding.listBids(reqId)
      setEvalBids(res.bids)
    } catch (err) {
      alert('Gagal memuat daftar penawaran')
      setEvalRequestId(null)
    } finally {
      setIsEvalLoading(false)
    }
  }

  const acceptBid = async (bidId: string) => {
    if (!evalRequestId) return
    setIsAccepting(bidId)
    try {
      // Create order via accepting bid. We simulate COD for now.
      const res = await api.bidding.acceptBid(evalRequestId, {
        bid_id: bidId,
        payment_method: 'va',
        delivery_address: 'Sesuai dengan alamat profil saya (Bidding System)'
      })
      alert('Penawaran diterima! Pesanan telah dibuat.')
      setEvalRequestId(null)
      router.push(`/dashboard/pesanan/${res.order.id}/bayar`)
    } catch (err: any) {
      alert(err.message || 'Gagal menerima penawaran')
      setIsAccepting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Lelang</h1>
          <p className="text-gray-500 mt-1">Dapatkan harga terbaik dari berbagai pemasok.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="btn btn-primary">
          <Plus className="w-5 h-5" />
          Buat Lelang Baru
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
            <div key={req.id} className="card p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className={`badge ${req.status === 'open' ? 'badge-blue' : 'badge-gray'} mb-2 inline-flex`}>
                    {req.status === 'open' ? 'Terbuka' : 'Ditutup'}
                  </span>
                  <h3 className="font-bold text-lg">{req.item_name}</h3>
                </div>
                <div className="text-right">
                  <div className="text-[var(--amber-sun)] font-bold text-lg">Rp{req.budget_limit.toLocaleString('id-ID')}</div>
                  <div className="text-xs text-gray-500">Maks. per unit</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 border-y border-gray-100 mb-4">
                <div>
                  <p className="text-xs text-gray-500">Volume</p>
                  <p className="font-semibold">{req.volume} unit</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Kategori</p>
                  <p className="font-semibold">{req.category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tenggat Waktu</p>
                  <p className="font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {new Date(req.deadline).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Penawaran Masuk</p>
                  <p className="font-semibold">{req.bids_count} pemasok</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => openEval(req.id)}
                  disabled={req.bids_count === 0}
                  className="btn btn-outline btn-sm"
                >
                  {req.status === 'open' ? 'Bandingkan Penawaran' : 'Lihat Hasil'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Bid Evaluation Modal ──────────────────────────────────────────── */}
      {evalRequestId && (
        <div className="modal-overlay">
          <div className="modal max-h-[90vh] overflow-y-auto max-w-4xl w-full">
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
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm border-y border-gray-200">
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
                      <tr key={bid.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">{bid.store_name}</td>
                        <td className="py-4 px-4">
                          <span className="distance-badge">
                            <Navigation className="w-3 h-3" /> {bid.distance_km?.toFixed(1)} km
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-[var(--amber-sun)]">Rp{bid.bid_price.toLocaleString('id-ID')}</td>
                        <td className="py-4 px-4 font-bold text-[var(--green-nature)]">Rp{bid.total_cost.toLocaleString('id-ID')}</td>
                        <td className="py-4 px-4 text-sm text-gray-600 max-w-[200px] truncate" title={bid.notes}>{bid.notes || '-'}</td>
                        <td className="py-4 px-4 text-right">
                          <button 
                            onClick={() => acceptBid(bid.id)}
                            disabled={isAccepting === bid.id}
                            className="btn btn-primary btn-sm"
                          >
                            {isAccepting === bid.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Terima Tawaran'}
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

    </div>
  )
}

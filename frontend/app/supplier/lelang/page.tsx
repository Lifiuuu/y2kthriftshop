'use client'

import { useState, useEffect } from 'react'
import { api, RFQBoardItem, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useForm } from 'react-hook-form'
import { Loader2, Navigation, Handshake, CheckCircle2 } from 'lucide-react'

export default function SupplierBiddingBoard() {
  const [board, setBoard] = useState<RFQBoardItem[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Bid submission state
  const [activeRfq, setActiveRfq] = useState<RFQBoardItem | null>(null)
  const [bidPrice, setBidPrice] = useState<number>(0)
  const [bidNotes, setBidNotes] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bidError, setBidError] = useState<string | null>(null)

  useEffect(() => {
    loadBoard()
  }, [])

  const loadBoard = async () => {
    setIsLoading(true)
    try {
      const [storeRes, { data, error }] = await Promise.all([
        api.stores.my().catch(() => ({ store: null })),
        supabase.from('requests').select('*').order('created_at', { ascending: false })
      ])
      
      if (error) {
        console.error('Supabase fetch error:', error)
      }
      
      console.log("Fetched Requests:", data)
      
      setStore(storeRes.store)
      setBoard(data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openBidModal = (rfq: RFQBoardItem) => {
    setActiveRfq(rfq)
    setBidPrice(rfq.my_bid_price || rfq.budget_limit) // default to budget limit or prev bid
    setBidNotes('')
    setBidError(null)
  }

  const submitBid = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeRfq) return

    if (bidPrice > activeRfq.budget_limit) {
      setBidError(`Harga tidak boleh melebihi budget maksimal (Rp${activeRfq.budget_limit.toLocaleString('id-ID')})`)
      return
    }

    setIsSubmitting(true)
    setBidError(null)
    try {
      await api.bidding.submitBid({
        request_id: activeRfq.id,
        bid_price: bidPrice,
        notes: bidNotes
      })
      await loadBoard()
      setActiveRfq(null)
    } catch (err: any) {
      setBidError(err.message || 'Gagal mengirimkan penawaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  if (!store || !store.verified) {
    return (
      <div className="empty-state bg-white rounded-xl border border-amber-200">
        <div className="text-amber-500 mb-4"><Handshake className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Akses Papan Lelang Terkunci</h3>
        <p className="mt-2 text-gray-500 max-w-md">
          Toko Anda harus diverifikasi oleh admin sebelum dapat melihat dan berpartisipasi dalam lelang pengadaan pangan.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Papan Lelang</h1>
        <p className="text-gray-500 mt-1">Berikan penawaran terbaik Anda untuk memenuhi permintaan konsumen.</p>
      </div>

      {board.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><Handshake className="w-16 h-16 opacity-50 mx-auto" /></div>
          <h3 className="text-lg font-bold">Tidak ada lelang aktif</h3>
          <p className="mt-2 mb-4 text-gray-500">Belum ada permintaan pengadaan di sekitar Anda saat ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {board.map((item) => (
              <div key={item.id} className="card p-5 flex flex-col border rounded-xl shadow-sm">
                <h3 className="font-bold text-lg text-gray-900">{item.item_name}</h3>
                <p className="text-sm text-gray-600 mt-1">Kategori: <span className="font-semibold capitalize">{item.category}</span></p>
                <p className="text-sm text-gray-600 mt-1">Kebutuhan: <span className="font-semibold">{item.volume} unit</span></p>
                <p className="text-sm text-gray-600 mt-1">
                  Budget Maksimal: <span className="font-bold text-[var(--amber-sun)]">Rp{Number(item.budget_limit).toLocaleString('id-ID')}</span>
                </p>
                <p className="text-sm text-gray-600 mt-1">Batas Waktu: <span className="font-semibold">{new Date(item.deadline).toLocaleDateString('id-ID')}</span></p>

                {item.notes && (
                  <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 mt-3 italic">
                    "{item.notes}"
                  </div>
                )}

                <div className="mt-auto pt-4">
                  <button
                    onClick={() => openBidModal(item)}
                    className="btn btn-primary btn-full"
                  >
                    Berikan Penawaran
                  </button>
                </div>
              </div>
            ))}
          </div>
      )}

      {/* ── Bid Submission Modal ──────────────────────────────────────────── */}
      {activeRfq && (
        <div className="modal-overlay">
          <div className="modal max-w-md w-full">
            <h2 className="text-xl font-bold mb-1">Ajukan Penawaran</h2>
            <p className="text-sm text-gray-500 mb-6">{activeRfq.item_name} ({activeRfq.volume} unit)</p>

            <form onSubmit={submitBid} className="space-y-4">
              
              <div>
                <label className="input-label">Harga Penawaran / Satuan (Rp)</label>
                <input 
                  type="number" 
                  className={`input ${bidError ? 'error' : ''}`}
                  value={bidPrice || ''}
                  onChange={(e) => setBidPrice(Number(e.target.value))}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Maksimal: Rp{activeRfq.budget_limit.toLocaleString('id-ID')}</p>
              </div>

              <div>
                <label className="input-label">Pesan untuk Konsumen (Opsional)</label>
                <textarea 
                  className="input min-h-[80px]"
                  placeholder="Beri tahu konsumen keunggulan produk Anda..."
                  value={bidNotes}
                  onChange={(e) => setBidNotes(e.target.value)}
                />
              </div>

              {bidError && <p className="input-error bg-red-50 p-2 rounded">{bidError}</p>}

              <div className="flex gap-3 pt-4 border-t mt-6">
                <button type="button" onClick={() => setActiveRfq(null)} className="flex-1 btn btn-ghost" disabled={isSubmitting}>Batal</button>
                <button type="submit" className="flex-1 btn btn-primary" disabled={isSubmitting || !bidPrice}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Kirim Tawaran'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  )
}

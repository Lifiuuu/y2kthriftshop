'use client'

import { useState, useEffect } from 'react'
import { api, RFQBoardItem, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface MyBid {
  id: string
  request_id: string
  store_id: string
  bid_price: number
  total_cost: number
  notes?: string
  status: string
  payment_status: string
  dp_amount?: number
  dp_receipt_url?: string
  // joined data
  item_name?: string
  customer_name?: string
  volume?: number
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useSupplierLelang() {
  const [board, setBoard] = useState<RFQBoardItem[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeRfq, setActiveRfq] = useState<RFQBoardItem | null>(null)
  const [bidPrice, setBidPrice] = useState<number>(0)
  const [bidNotes, setBidNotes] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bidError, setBidError] = useState<string | null>(null)

  // DP verification state
  const [myBids, setMyBids] = useState<MyBid[]>([])
  const [dpVerifyBid, setDpVerifyBid] = useState<MyBid | null>(null)
  const [isDpConfirming, setIsDpConfirming] = useState(false)
  
  // BAST Barcode
  const [showBarcodeBidId, setShowBarcodeBidId] = useState<string | null>(null)
  const [submittedRequestIds, setSubmittedRequestIds] = useState<string[]>([])

  useEffect(() => { loadBoard() }, [])

  const loadBoard = async () => {
    setIsLoading(true)
    try {
      const [storeRes, { data, error }] = await Promise.all([
        api.stores.my().catch(() => ({ store: null })),
        supabase.from('requests').select('*').neq('status', 'closed').order('created_at', { ascending: false }),
      ])
      if (error) console.error('Supabase fetch error:', error)
      setStore(storeRes.store)
      setBoard(((data as any[]) || []).filter(r => r?.status !== 'closed'))

      // Load bids milik supplier setelah store tersedia
      if (storeRes.store?.id) {
        await Promise.all([
          loadMyBids(storeRes.store.id),
          loadSubmittedRequestIds()
        ])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  /** Ambil semua bid yang sudah diajukan supplier ini (yang sudah diterima/dalam proses DP) */
  const loadMyBids = async (storeId: string) => {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          id,
          request_id,
          store_id,
          bid_price,
          notes,
          status,
          payment_status,
          dp_amount,
          dp_receipt_url,
          requests(item_name, customer_id, volume)
        `)
        .eq('store_id', storeId)
        .in('payment_status', ['menunggu_dp', 'menunggu_verifikasi_dp', 'dp_dibayar'])
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading my bids:', error)
        return
      }

      const bids: MyBid[] = ((data as any[]) || []).map((b: any) => ({
        id: b.id,
        request_id: b.request_id,
        store_id: b.store_id,
        bid_price: b.bid_price,
        total_cost: b.bid_price, // fallback, akan dihitung dari dp_amount jika ada
        notes: b.notes,
        status: b.status,
        payment_status: b.payment_status ?? 'menunggu_dp',
        dp_amount: b.dp_amount,
        dp_receipt_url: b.dp_receipt_url,
        item_name: b.requests?.item_name ?? 'Komoditas',
        customer_name: b.requests?.customer_id ?? 'Customer',
        volume: b.requests?.volume ?? 1,
      }))

      setMyBids(bids)
    } catch (err) {
      console.error('loadMyBids error:', err)
    }
  }

  const loadSubmittedRequestIds = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const userId = session?.user?.id
      
      console.log("1. User ID:", userId)
      if (!userId) return

      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', userId)
        .single()
        
      if (storeError) {
        console.error('Error fetching store:', storeError)
        return
      }
      
      console.log("2. Store ID:", storeData?.id)
      if (!storeData?.id) return

      const { data: bidsData, error } = await supabase
        .from('bids')
        .select('request_id')
        .eq('store_id', storeData.id)
      
      if (error) {
        console.error('Error loading supplier bids:', error)
        return
      }
      
      console.log("3. Data Bids:", bidsData)

      const ids = (bidsData as any[] || []).map((b: any) => b.request_id)
      setSubmittedRequestIds(ids)
    } catch (err) {
      console.error('loadSubmittedRequestIds error:', err)
    }
  }

  const openBidModal = (rfq: RFQBoardItem) => {
    if (submittedRequestIds.includes(rfq.id)) return
    setActiveRfq(rfq)
    setBidPrice(Math.floor(Number(rfq.my_bid_price || rfq.budget_limit)))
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

    // TUGAS 3: Perlindungan Lapis Kedua
    if (store?.id) {
      const { data: existingBids, error: checkError } = await supabase
        .from('bids')
        .select('id')
        .eq('request_id', activeRfq.id)
        .eq('store_id', store.id)

      if (existingBids && existingBids.length > 0) {
        alert('Anda sudah mengajukan penawaran untuk lelang ini')
        setActiveRfq(null)
        return
      }
    }

    setIsSubmitting(true)
    setBidError(null)
    try {
      await api.bidding.submitBid({ request_id: activeRfq.id, bid_price: bidPrice, notes: bidNotes })
      await loadBoard()
      setActiveRfq(null)
    } catch (err: any) {
      setBidError(err.message || 'Gagal mengirimkan penawaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  /** Konfirmasi DP oleh supplier — update payment_status menjadi 'dp_dibayar' */
  const confirmDp = async (bidId: string) => {
    setIsDpConfirming(true)
    try {
      const { error } = await supabase
        .from('bids')
        .update({ payment_status: 'dp_dibayar' })
        .eq('id', bidId)

      if (error) throw new Error('Gagal mengkonfirmasi DP: ' + error.message)

      // Update state lokal tanpa reload penuh
      setMyBids(prev =>
        prev.map(b => b.id === bidId ? { ...b, payment_status: 'dp_dibayar' } : b)
      )
      setDpVerifyBid(null)
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan saat konfirmasi DP')
    } finally {
      setIsDpConfirming(false)
    }
  }

  return {
    board, store, isLoading,
    activeRfq, setActiveRfq,
    bidPrice, setBidPrice,
    bidNotes, setBidNotes,
    isSubmitting, bidError,
    openBidModal, submitBid,
    // DP verification
    myBids,
    dpVerifyBid, setDpVerifyBid,
    isDpConfirming,
    confirmDp,
    submittedRequestIds,
    showBarcodeBidId, setShowBarcodeBidId,
  }
}

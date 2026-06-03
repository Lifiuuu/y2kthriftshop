'use client'

import { useState, useEffect } from 'react'
import { api, RFQBoardItem, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'

export function useSupplierLelang() {
  const [board, setBoard] = useState<RFQBoardItem[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeRfq, setActiveRfq] = useState<RFQBoardItem | null>(null)
  const [bidPrice, setBidPrice] = useState<number>(0)
  const [bidNotes, setBidNotes] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bidError, setBidError] = useState<string | null>(null)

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
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openBidModal = (rfq: RFQBoardItem) => {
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

  return {
    board, store, isLoading,
    activeRfq, setActiveRfq,
    bidPrice, setBidPrice,
    bidNotes, setBidNotes,
    isSubmitting, bidError,
    openBidModal, submitBid,
  }
}

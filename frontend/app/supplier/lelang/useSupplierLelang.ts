'use client'

import { useState, useEffect } from 'react'
import { api, Store, RFQBoardItem } from '@/lib/api'

export function useSupplierLelang() {
  const [board, setBoard] = useState<RFQBoardItem[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Bidding states
  const [activeRfq, setActiveRfq] = useState<RFQBoardItem | null>(null)
  const [bidPrice, setBidPrice] = useState<number | ''>('')
  const [bidNotes, setBidNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bidError, setBidError] = useState<string | null>(null)

  // Track what we've already bid on locally
  const [submittedRequestIds, setSubmittedRequestIds] = useState<string[]>([])

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [boardRes, storeRes] = await Promise.all([
        api.bidding.supplierBoard(),
        api.stores.my()
      ])
      setBoard(boardRes.data || [])
      if (storeRes.store) {
        setStore(storeRes.store)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openBidModal = (rfq: RFQBoardItem) => {
    setActiveRfq(rfq)
    setBidPrice(rfq.budget_limit)
    setBidNotes('')
    setBidError(null)
  }

  const submitBid = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeRfq || !bidPrice) return
    setIsSubmitting(true)
    setBidError(null)
    try {
      await api.bidding.submitBid({
        request_id: activeRfq.id,
        bid_price: Number(bidPrice),
        notes: bidNotes
      })
      alert('Penawaran berhasil dikirim!')
      setSubmittedRequestIds(prev => [...prev, activeRfq.id])
      setActiveRfq(null)
      loadData()
    } catch (err: any) {
      setBidError(err.message || 'Gagal mengirim penawaran')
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
    submittedRequestIds,
  }
}

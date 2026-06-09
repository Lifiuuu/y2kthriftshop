'use client'

import { useState, useEffect } from 'react'
import { api, BidComparison, RFQ } from '@/lib/api'

// Tasks 5.1 & 5.2: All DP and Pelunasan manual state/logic removed.
// Tasks 5.3: Added filter state.

// ── Hook ──────────────────────────────────────────────────────────────────────

export type StatusFilter = 'all' | 'open' | 'closed'

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all',    label: 'Semua' },
  { value: 'open',   label: 'Aktif' },
  { value: 'closed', label: 'Ditutup' },
]

export function useConsumerLelang() {
  const [requests, setRequests] = useState<RFQ[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [evalRequestId, setEvalRequestId] = useState<string | null>(null)
  const [evalBids, setEvalBids] = useState<BidComparison[]>([])
  const [isEvalLoading, setIsEvalLoading] = useState(false)
  const [isAccepting, setIsAccepting] = useState<string | null>(null)

  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const [categories, setCategories] = useState<{value: string, label: string}[]>([])

  useEffect(() => { 
    loadRequests() 
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const res = await api.categories.list()
      const cats = res.categories || []
      const options = [{ value: '', label: 'Semua Komoditas' }]
      cats.forEach(c => options.push({ value: c.slug, label: c.name }))
      setCategories(options)
    } catch (err) {
      console.error(err)
    }
  }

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

  // Task 5.3: Apply filters to requests
  const filteredRequests = requests.filter(req => {
    if (categoryFilter && req.category !== categoryFilter) return false
    if (statusFilter === 'open' && req.status !== 'open') return false
    if (statusFilter === 'closed' && req.status !== 'closed') return false
    return true
  })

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

  /** Accept bid — calls backend which auto-creates order + Xendit DP invoice */
  const acceptBid = async (bidId: string, rfqId: string, deliveryAddress: string) => {
    setIsAccepting(bidId)
    try {
      const res = await api.bidding.acceptBid(rfqId, {
        bid_id: bidId,
        delivery_address: deliveryAddress,
      })
      alert('Tawaran diterima! Silakan cek halaman Pesanan Lelang untuk membayar DP.')
      setEvalRequestId(null)
      loadRequests()
      return res.order
    } catch (err: any) {
      alert(err.message || 'Gagal menerima penawaran')
      return null
    } finally {
      setIsAccepting(null)
    }
  }

  return {
    requests,
    filteredRequests,
    isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval,
    acceptBid,
    // Filters
    categoryFilter, setCategoryFilter,
    statusFilter, setStatusFilter,
    categories,
  }
}

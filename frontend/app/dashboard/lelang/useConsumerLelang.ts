'use client'

import { useState, useEffect } from 'react'
import { api, RFQ, BidComparison } from '@/lib/api'
import { useRouter } from 'next/navigation'

export function useConsumerLelang() {
  const router = useRouter()
  const [requests, setRequests] = useState<RFQ[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [evalRequestId, setEvalRequestId] = useState<string | null>(null)
  const [evalBids, setEvalBids] = useState<BidComparison[]>([])
  const [isEvalLoading, setIsEvalLoading] = useState(false)
  const [isAccepting, setIsAccepting] = useState<string | null>(null)

  useEffect(() => { loadRequests() }, [])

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

  const acceptBid = async (bidId: string, paymentMethod: 'va' | 'qris') => {
    if (!evalRequestId) return
    setIsAccepting(bidId)
    try {
      const res = await api.bidding.acceptBid(evalRequestId, {
        bid_id: bidId,
        payment_method: paymentMethod,
        delivery_address: 'Sesuai dengan alamat profil saya (Bidding System)',
      })
      alert('Penawaran diterima! Pesanan telah dibuat.')
      setEvalRequestId(null)
      router.push(`/dashboard/pesanan/${res.order.id}/bayar`)
    } catch (err: any) {
      alert(err.message || 'Gagal menerima penawaran')
      setIsAccepting(null)
    }
  }

  return {
    requests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval, acceptBid,
  }
}

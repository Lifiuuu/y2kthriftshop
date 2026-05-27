'use client'

import { useState, useEffect } from 'react'
import { api, Store } from '@/lib/api'

export function useAdminVerifikasi() {
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState<string | null>(null)

  useEffect(() => { loadStores() }, [])

  const loadStores = async () => {
    setIsLoading(true)
    try {
      const res = await api.admin.pendingStores()
      setStores(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerify = async (id: string) => {
    setIsProcessing(id)
    try {
      await api.admin.verifyStore(id)
      setStores(stores.filter(s => s.id !== id))
    } catch {
      alert('Gagal memverifikasi toko.')
    } finally {
      setIsProcessing(null)
    }
  }

  const handleReject = async (id: string) => {
    const reason = prompt('Masukkan alasan penolakan:')
    if (!reason) return
    setIsProcessing(id)
    try {
      await api.admin.rejectStore(id, reason)
      setStores(stores.filter(s => s.id !== id))
    } catch {
      alert('Gagal menolak toko.')
    } finally {
      setIsProcessing(null)
    }
  }

  return { stores, isLoading, isProcessing, handleVerify, handleReject }
}

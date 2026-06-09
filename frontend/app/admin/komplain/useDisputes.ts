'use client'

import { useState, useEffect } from 'react'
import { api, Refund } from '@/lib/api'

export function useDisputes() {
  const [disputes, setDisputes] = useState<Refund[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Pagination (optional if needed)
  const [page, setPage] = useState(1)

  const fetchDisputes = async () => {
    try {
      setLoading(true)
      const res = await api.disputes.list()
      setDisputes(res.data || [])
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data komplain')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDisputes()
  }, [page])

  const resolveDispute = async (id: string, action: 'approve' | 'reject', reason?: string) => {
    try {
      await api.disputes.resolve(id, action, reason)
      // Refresh list
      await fetchDisputes()
      return true
    } catch (err: any) {
      throw new Error(err.message || 'Gagal menyelesaikan komplain')
    }
  }

  return { disputes, loading, error, resolveDispute, fetchDisputes }
}

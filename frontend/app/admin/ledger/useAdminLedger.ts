'use client'

import { useState, useEffect } from 'react'
import { api, LedgerResponse } from '@/lib/api'

export function useAdminLedger() {
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('monthly')
  const [data, setData] = useState<LedgerResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadLedger()
  }, [granularity])

  const loadLedger = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.admin.ledger(granularity)
      setData(res)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Gagal memuat laporan transaksi')
    } finally {
      setIsLoading(false)
    }
  }

  return { granularity, setGranularity, data, isLoading, error }
}

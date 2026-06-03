'use client'

import { useState, useEffect } from 'react'
import { api, Store, SalesSummaryResponse } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export function useSupplierDashboard() {
  const { profile } = useAuth()
  const [store, setStore] = useState<Store | null>(null)
  const [salesData, setSalesData] = useState<SalesSummaryResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.stores.my().catch(() => ({ store: null })),
      api.supplier.salesSummary(6).catch(() => null)
    ])
    .then(([storeRes, salesRes]) => {
      setStore(storeRes.store)
      setSalesData(salesRes)
    })
    .finally(() => setIsLoading(false))
  }, [])

  return { profile, store, salesData, isLoading }
}

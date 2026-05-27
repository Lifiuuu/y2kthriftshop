'use client'

import { useState, useEffect } from 'react'
import { api, Store } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export function useSupplierDashboard() {
  const { profile } = useAuth()
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    api.stores.my()
      .then(res => setStore(res.store))
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [])

  return { profile, store, isLoading }
}

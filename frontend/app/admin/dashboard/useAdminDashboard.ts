'use client'

import { useState, useEffect } from 'react'
import { api, AdminDashboard as AdminDashboardType } from '@/lib/api'

export function useAdminDashboard() {
  const [data, setData] = useState<AdminDashboardType | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    api.admin.dashboard()
      .then(res => setData(res))
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  return { data, isLoading }
}

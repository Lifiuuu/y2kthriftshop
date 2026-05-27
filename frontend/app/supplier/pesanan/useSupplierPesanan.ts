'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'

export function useSupplierPesanan() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasStore, setHasStore] = useState(true)

  useEffect(() => {
    api.stores.my()
      .then(res => {
        if (!res.store) { setHasStore(false); setIsLoading(false); return }
        fetchOrders()
      })
      .catch(() => { setHasStore(false); setIsLoading(false) })
  }, [])

  const fetchOrders = async () => {
    try {
      const res = await api.orders.supplierList()
      setOrders(res.data || [])
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar pesanan')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: 'Perlu Diproses', cls: 'bg-amber-100 text-amber-800' },
      processing: { label: 'Sedang Dikemas', cls: 'bg-blue-100 text-blue-800' },
      shipped: { label: 'Dalam Pengiriman', cls: 'bg-purple-100 text-purple-800' },
      completed: { label: 'Selesai', cls: 'bg-green-100 text-green-800' },
    }
    const found = map[status] || { label: status, cls: 'bg-gray-100 text-gray-800' }
    return found
  }

  return { orders, isLoading, error, hasStore, getStatusBadge }
}

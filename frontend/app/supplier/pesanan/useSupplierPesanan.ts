'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'

export type TabKey = 'semua' | 'belum_bayar' | 'dikemas' | 'dikirim' | 'selesai' | 'dibatalkan'

export function useSupplierPesanan() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasStore, setHasStore] = useState(true)
  const [activeTab, setActiveTab] = useState<TabKey>('semua')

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

  const getStatusBadge = (order: Order) => {
    if (order.status === 'pending' && order.payment_receipt_url) {
      return { label: 'Menunggu Konfirmasi', cls: 'bg-orange-100 text-orange-800' }
    }
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: 'Menunggu', cls: 'bg-slate-100 text-slate-800' },
      processing: { label: 'Dikemas', cls: 'bg-amber-100 text-amber-800' },
      shipped: { label: 'Dikirim', cls: 'bg-blue-100 text-blue-800' },
      completed: { label: 'Selesai', cls: 'bg-emerald-100 text-emerald-800' },
      cancelled: { label: 'Dibatalkan', cls: 'bg-red-100 text-red-800' },
    }
    return map[order.status] || { label: order.status, cls: 'bg-gray-100 text-gray-800' }
  }

  const filteredOrders = orders.filter(o => {
    switch (activeTab) {
      case 'belum_bayar': return o.status === 'pending' && o.payment_status !== 'paid'
      case 'dikemas': return o.status === 'processing' || (o.status === 'pending' && o.payment_status === 'paid')
      case 'dikirim': return o.status === 'shipped'
      case 'selesai': return o.status === 'completed'
      case 'dibatalkan': return o.status === 'cancelled'
      case 'semua':
      default: return true
    }
  })

  const counts = {
    semua: orders.length,
    belum_bayar: orders.filter(o => o.status === 'pending' && o.payment_status !== 'paid').length,
    dikemas: orders.filter(o => o.status === 'processing' || (o.status === 'pending' && o.payment_status === 'paid')).length,
    dikirim: orders.filter(o => o.status === 'shipped').length,
    selesai: orders.filter(o => o.status === 'completed').length,
    dibatalkan: orders.filter(o => o.status === 'cancelled').length,
  }

  return { orders, filteredOrders, isLoading, error, hasStore, getStatusBadge, activeTab, setActiveTab, counts }
}

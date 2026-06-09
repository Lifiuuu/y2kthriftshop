'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'

export type TabKey = 'semua' | 'belum_bayar' | 'dikemas' | 'dikirim' | 'selesai' | 'dibatalkan'
export type SourceType = 'reguler' | 'lelang'

export function useSupplierPesanan() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasStore, setHasStore] = useState(true)
  
  // Tabs
  const [activeSource, setActiveSource] = useState<SourceType>('reguler')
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

  // Regular order badges
  const getStatusBadge = (order: Order) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: 'Menunggu Pembayaran', cls: 'bg-slate-100 text-slate-800' },
      processing: { label: 'Dikemas', cls: 'bg-amber-100 text-amber-800' },
      shipped: { label: 'Dikirim', cls: 'bg-blue-100 text-blue-800' },
      completed: { label: 'Selesai', cls: 'bg-emerald-100 text-emerald-800' },
      cancelled: { label: 'Dibatalkan', cls: 'bg-red-100 text-red-800' },
      komplain: { label: 'Komplain', cls: 'bg-red-100 text-red-800' },
      refunded: { label: 'Direfund', cls: 'bg-gray-100 text-gray-800' },
    }
    return map[order.status] || { label: order.status, cls: 'bg-gray-100 text-gray-800' }
  }

  const getAuctionStatusBadge = (order: Order) => {
    if (order.status === 'completed') {
      return { label: 'Selesai (Lunas)', cls: 'bg-emerald-100 text-emerald-800' }
    }
    if (order.status === 'shipped') {
      if (order.payment_status === 'menunggu_pelunasan') {
        return { label: 'Menunggu Pelunasan', cls: 'bg-blue-100 text-blue-800' }
      }
      return { label: 'Dikirim', cls: 'bg-blue-100 text-blue-800' }
    }
    if (order.status === 'processing') {
      return { label: 'Dikemas', cls: 'bg-amber-100 text-amber-800' }
    }
    if (order.status === 'cancelled') {
      return { label: 'Dibatalkan', cls: 'bg-red-100 text-red-800' }
    }
    // Pending logic
    if (order.payment_status === 'menunggu_dp') {
      return { label: 'Menunggu DP Customer', cls: 'bg-amber-100 text-amber-800' }
    }
    return { label: 'Diproses', cls: 'bg-slate-100 text-slate-800' }
  }

  // Split logic
  const regularOrders = orders.filter(o => o.source === 'catalog')
  const auctionOrders = orders.filter(o => o.source === 'bidding')
  
  const currentSourceOrders = activeSource === 'lelang' ? auctionOrders : regularOrders

  const filteredOrders = currentSourceOrders.filter(o => {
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
    semua: currentSourceOrders.length,
    belum_bayar: currentSourceOrders.filter(o => o.status === 'pending' && o.payment_status !== 'paid').length,
    dikemas: currentSourceOrders.filter(o => o.status === 'processing' || (o.status === 'pending' && o.payment_status === 'paid')).length,
    dikirim: currentSourceOrders.filter(o => o.status === 'shipped').length,
    selesai: currentSourceOrders.filter(o => o.status === 'completed').length,
    dibatalkan: currentSourceOrders.filter(o => o.status === 'cancelled').length,
  }

  return { 
    orders, 
    filteredOrders, 
    isLoading, 
    error, 
    hasStore, 
    getStatusBadge, 
    getAuctionStatusBadge,
    activeTab, 
    setActiveTab, 
    activeSource, 
    setActiveSource,
    counts 
  }
}

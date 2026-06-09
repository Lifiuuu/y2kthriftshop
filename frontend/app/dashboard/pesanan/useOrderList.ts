'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'

// ── Source Categories ─────────────────────────────────────────────────────────
export type SourceType = 'reguler' | 'lelang'
export const SOURCE_TABS: { key: SourceType; label: string }[] = [
  { key: 'reguler', label: 'Pesanan Reguler' },
  { key: 'lelang',  label: 'Pesanan Lelang'  },
]

// ── Status Tabs (only for Reguler) ───────────────────────────────────────────
export type TabType = 'Semua' | 'Belum Bayar' | 'Dikemas' | 'Dikirim' | 'Selesai' | 'Dikembalikan' | 'Dibatalkan'
export const TABS: TabType[] = ['Semua', 'Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dikembalikan', 'Dibatalkan']

export function useOrderList() {
  // Task 3.1: source-level tabs
  const [activeSource, setActiveSource] = useState<SourceType>('reguler')
  // Task 3.4: status tab only applies to reguler
  const [activeTab, setActiveTab] = useState<TabType>('Semua')
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Task 3.2: fetch all orders (no source filter) – backend already returns all columns
  const fetchOrders = async (showLoading = true) => {
    if (showLoading) setIsLoading(true)
    try {
      const res = await api.orders.list()
      // @ts-ignore
      setOrders(res.data || [])
    } catch (err) {
      console.error('Failed to fetch orders', err)
    } finally {
      if (showLoading) setIsLoading(false)
    }
  }

  useEffect(() => { 
    fetchOrders(true)
    const interval = setInterval(() => {
      fetchOrders(false)
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  // Task 3.3: split by source first, then apply status filter for reguler
  const regularOrders = orders.filter(o => o.source === 'catalog')
  const auctionOrders = orders.filter(o => o.source === 'bidding')
  
  const currentSourceOrders = activeSource === 'lelang' ? auctionOrders : regularOrders

  const counts = {
    'Semua': currentSourceOrders.length,
    'Belum Bayar': currentSourceOrders.filter(o => o.status === 'pending' && o.payment_status === 'unpaid').length,
    'Dikemas': currentSourceOrders.filter(o => o.status === 'processing').length,
    'Dikirim': currentSourceOrders.filter(o => o.status === 'shipped').length,
    'Selesai': currentSourceOrders.filter(o => o.status === 'completed').length,
    'Dikembalikan': currentSourceOrders.filter(o => o.status === 'komplain' || o.status === 'refunded').length,
    'Dibatalkan': currentSourceOrders.filter(o => o.status === 'cancelled').length,
  }

  const filteredOrders: Order[] = currentSourceOrders.filter((order) => {
    if (activeTab === 'Semua') return true
    if (activeTab === 'Belum Bayar') return order.status === 'pending' && order.payment_status === 'unpaid'
    if (activeTab === 'Dikemas') return order.status === 'processing'
    if (activeTab === 'Dikirim') return order.status === 'shipped'
    if (activeTab === 'Selesai') return order.status === 'completed'
    if (activeTab === 'Dikembalikan') return order.status === 'komplain' || order.status === 'refunded'
    // @ts-ignore
    if (activeTab === 'Dibatalkan') return order.status === 'cancelled'
    return true
  })

  // Status badge for regular orders
  const getStatusBadge = (order: Order) => {
    if (order.status === 'pending' && order.payment_status === 'unpaid')
      return { label: 'Belum Bayar', colorClass: 'text-orange-600 bg-orange-50', icon: 'clock' }
    // @ts-ignore
    if (order.status === 'cancelled')
      return { label: 'Dibatalkan', colorClass: 'text-red-600 bg-red-50', icon: 'xcircle' }
    if (order.status === 'processing')
      return { label: 'Dikemas', colorClass: 'text-blue-600 bg-blue-50', icon: 'package' }
    if (order.status === 'shipped')
      return { label: 'Dikirim', colorClass: 'text-purple-600 bg-purple-50', icon: 'truck' }
    if (order.status === 'completed')
      return { label: 'Selesai', colorClass: 'text-green-600 bg-green-50', icon: 'checkcircle' }
    if (order.status === 'komplain')
      return { label: 'Komplain / Pengajuan Refund', colorClass: 'text-orange-600 bg-orange-50 border-orange-200 border', icon: 'alertcircle' }
    if (order.status === 'refunded')
      return { label: 'Dana Dikembalikan', colorClass: 'text-red-600 bg-red-50 border-red-200 border', icon: 'xcircle' }
    return null
  }

  // Task 3.5: Auction-specific status badge based on payment_status
  const getAuctionStatusBadge = (order: Order) => {
    switch (order.payment_status) {
      case 'menunggu_dp':
        return { label: 'Menunggu Pembayaran DP', colorClass: 'yellow', icon: 'clock' }
      case 'dp_dibayar':
        return { label: 'DP Terkonfirmasi ✓', colorClass: 'green', icon: 'checkcircle' }
      case 'menunggu_pelunasan':
        return { label: 'Menunggu Pelunasan', colorClass: 'blue', icon: 'clock' }
      case 'paid':
        return { label: 'Lunas ✓', colorClass: 'darkgreen', icon: 'checkcircle' }
      default:
        return { label: 'Diproses', colorClass: 'gray', icon: 'package' }
    }
  }

  return {
    activeSource, setActiveSource,
    activeTab, setActiveTab,
    filteredOrders,
    auctionOrders,
    regularOrders,
    isLoading,
    getStatusBadge,
    getAuctionStatusBadge,
    refreshOrders: fetchOrders,
    counts,
  }
}

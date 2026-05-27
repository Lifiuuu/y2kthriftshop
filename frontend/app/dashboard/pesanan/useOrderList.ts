'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'

export type TabType = 'Semua' | 'Belum Bayar' | 'Dikemas' | 'Dikirim' | 'Selesai' | 'Dibatalkan'
export const TABS: TabType[] = ['Semua', 'Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dibatalkan']

export function useOrderList() {
  const [activeTab, setActiveTab] = useState<TabType>('Semua')
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => { fetchOrders() }, [])

  const fetchOrders = async () => {
    setIsLoading(true)
    try {
      const res = await api.orders.list()
      // @ts-ignore
      setOrders(res.data || [])
    } catch (err) {
      console.error('Failed to fetch orders', err)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'Semua') return true
    if (activeTab === 'Belum Bayar') return order.status === 'pending' && order.payment_status === 'unpaid'
    if (activeTab === 'Dikemas') return order.status === 'processing'
    if (activeTab === 'Dikirim') return order.status === 'shipped'
    if (activeTab === 'Selesai') return order.status === 'completed'
    // @ts-ignore
    if (activeTab === 'Dibatalkan') return order.status === 'cancelled'
    return true
  })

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
    return null
  }

  return { activeTab, setActiveTab, filteredOrders, isLoading, getStatusBadge }
}

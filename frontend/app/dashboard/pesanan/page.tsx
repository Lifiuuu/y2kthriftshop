'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'
import Link from 'next/link'
import { Package, Truck, CheckCircle, Clock, XCircle, Store, ChevronRight } from 'lucide-react'

type TabType = 'Semua' | 'Belum Bayar' | 'Dikemas' | 'Dikirim' | 'Selesai' | 'Dibatalkan'

const TABS: TabType[] = ['Semua', 'Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dibatalkan']

export default function OrderListPage() {
  const [activeTab, setActiveTab] = useState<TabType>('Semua')
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchOrders()
  }, [])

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
    if (order.status === 'pending' && order.payment_status === 'unpaid') {
      return <span className="flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded-md text-xs font-semibold"><Clock className="w-3 h-3"/> Belum Bayar</span>
    }
    // @ts-ignore
    if (order.status === 'cancelled') {
      return <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-md text-xs font-semibold"><XCircle className="w-3 h-3"/> Dibatalkan</span>
    }
    if (order.status === 'processing') {
      return <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md text-xs font-semibold"><Package className="w-3 h-3"/> Dikemas</span>
    }
    if (order.status === 'shipped') {
      return <span className="flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-1 rounded-md text-xs font-semibold"><Truck className="w-3 h-3"/> Dikirim</span>
    }
    if (order.status === 'completed') {
      return <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-md text-xs font-semibold"><CheckCircle className="w-3 h-3"/> Selesai</span>
    }
    return null
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pesanan Saya</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="flex overflow-x-auto hide-scrollbar">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[var(--green-nature)] text-[var(--green-nature)]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">Memuat pesanan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Tidak ada pesanan untuk status ini.</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                <div className="flex items-center gap-2 font-semibold text-gray-800">
                  <Store className="w-4 h-4 text-gray-500" />
                  {order.store?.store_name || 'Toko tidak diketahui'}
                </div>
                {getStatusBadge(order)}
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">Total Belanja</p>
                  <p className="text-lg font-bold text-[var(--amber-sun)]">Rp{order.total_price.toLocaleString('id-ID')}</p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <Link 
                    href={`/dashboard/pesanan/${order.id}`}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1 px-4 py-2 bg-[var(--green-mist)] text-[var(--green-nature)] hover:bg-[#d1e6d8] transition-colors rounded-lg font-medium text-sm"
                  >
                    Lihat Rincian <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

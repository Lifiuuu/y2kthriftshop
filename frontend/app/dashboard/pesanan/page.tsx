'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'
import { Loader2, Package, Truck, CheckCircle2, ChevronRight, ListOrdered } from 'lucide-react'
import Link from 'next/link'

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'catalog' | 'bidding'>('catalog')

  useEffect(() => {
    loadOrders()
  }, [activeTab])

  const loadOrders = async () => {
    setIsLoading(true)
    try {
      const res = await api.orders.list(activeTab)
      setOrders(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusConfig = (status: string, payment_status: string) => {
    if (status === 'pending' && payment_status === 'unpaid') {
      return { label: 'Menunggu Pembayaran', color: 'badge-amber', icon: Loader2 }
    }
    switch (status) {
      case 'pending': return { label: 'Menunggu Konfirmasi', color: 'badge-blue', icon: Loader2 }
      case 'processing': return { label: 'Diproses Pemasok', color: 'badge-blue', icon: Package }
      case 'shipped': return { label: 'Sedang Dikirim', color: 'badge-amber', icon: Truck }
      case 'completed': return { label: 'Selesai', color: 'badge-green', icon: CheckCircle2 }
      default: return { label: status, color: 'badge-gray', icon: Package }
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesanan Saya</h1>
        <p className="text-gray-500 mt-1">Lacak status pesanan dan riwayat belanja Anda.</p>
      </div>

      <div className="tabs mb-6 w-full max-w-sm">
        <button 
          className={`tab ${activeTab === 'catalog' ? 'active' : ''}`}
          onClick={() => setActiveTab('catalog')}
        >
          Beli Langsung
        </button>
        <button 
          className={`tab ${activeTab === 'bidding' ? 'active' : ''}`}
          onClick={() => setActiveTab('bidding')}
        >
          Hasil Lelang
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
      ) : orders.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><ListOrdered className="w-16 h-16 opacity-50 mx-auto" /></div>
          <h3 className="text-lg font-bold">Belum ada pesanan</h3>
          <p className="mt-2 mb-6">Riwayat pesanan Anda untuk kategori ini masih kosong.</p>
          <Link href={activeTab === 'catalog' ? '/dashboard' : '/dashboard/lelang'} className="btn btn-outline">
            {activeTab === 'catalog' ? 'Mulai Belanja' : 'Lihat Lelang Saya'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const statusConfig = getStatusConfig(order.status, order.payment_status)
            const StatusIcon = statusConfig.icon
            
            return (
              <Link key={order.id} href={`/dashboard/pesanan/${order.id}`} className="block">
                <div className="card p-0 hover:border-[var(--green-nature)] transition-colors cursor-pointer group">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
                    <div className="flex items-center gap-3">
                      <StoreBadge storeName={order.store?.store_name} />
                      <span className="text-xs text-gray-500 hidden sm:inline">{order.id.split('-')[0].toUpperCase()}</span>
                    </div>
                    <span className={`badge ${statusConfig.color}`}>
                      <StatusIcon className={`w-3 h-3 mr-1 ${order.status === 'pending' || order.status === 'processing' ? 'animate-spin' : ''}`} />
                      {statusConfig.label}
                    </span>
                  </div>
                  
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex gap-4 items-center flex-1">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center">
                        📦
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">
                          {order.items && order.items.length > 0 ? order.items[0].product_name : 'Item Pesanan'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {order.items?.length === 1 
                            ? `${order.items[0].quantity} ${order.items[0].unit}` 
                            : `${order.items?.[0]?.quantity} ${order.items?.[0]?.unit} + ${order.items!.length - 1} produk lainnya`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right flex items-center gap-4">
                      <div className="hidden sm:block">
                        <p className="text-xs text-gray-500 mb-1">Total Belanja</p>
                        <p className="font-bold text-gray-900">Rp{order.total_price.toLocaleString('id-ID')}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[var(--green-nature)] transition-colors" />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StoreBadge({ storeName }: { storeName?: string }) {
  return (
    <div className="flex items-center gap-1.5 font-semibold text-gray-700 text-sm">
      <span className="w-5 h-5 rounded-full bg-[var(--green-pale)] text-[var(--green-nature)] flex items-center justify-center text-[10px]">
        {storeName?.charAt(0) || 'S'}
      </span>
      {storeName || 'Pemasok'}
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { api, Order } from '@/lib/api'
import { Loader2, PackageSearch, ArrowRight, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SupplierOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasStore, setHasStore] = useState(true)

  useEffect(() => {
    // Check store first to align with dashboard logic
    api.stores.my().then(res => {
      if (!res.store) {
        setHasStore(false)
        setIsLoading(false)
        return
      }
      fetchOrders()
    }).catch(() => {
      setHasStore(false)
      setIsLoading(false)
    })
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
    switch (status) {
      case 'pending': return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Perlu Diproses</span>
      case 'processing': return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Sedang Dikemas</span>
      case 'shipped': return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">Dalam Pengiriman</span>
      case 'completed': return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Selesai</span>
      default: return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{status}</span>
    }
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!hasStore) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center">
        <StoreIcon className="w-20 h-20 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h2>
        <p className="text-gray-500 max-w-md mb-8">
          Anda belum memiliki toko terdaftar. Daftarkan toko Anda untuk mulai mengelola pesanan pelanggan.
        </p>
        <Link href="/supplier/toko-saya" className="btn btn-primary">
          Daftarkan Toko
        </Link>
      </div>
    )
  }

  if (error) return <div className="text-center text-red-500 py-12">{error}</div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h1>
        <p className="text-gray-500 mt-1">Kelola pesanan yang masuk ke toko Anda.</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state py-16 bg-white rounded-xl border border-gray-200">
          <PackageSearch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">Belum ada pesanan</h3>
          <p className="text-gray-500 mt-2">Pesanan yang masuk akan muncul di sini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map((order) => (
            <div key={order.id} className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-sm font-semibold text-gray-600">#{order.id.slice(0, 8).toUpperCase()}</span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="text-sm text-gray-600">
                  Total: <strong className="text-gray-900">Rp{order.total_price.toLocaleString('id-ID')}</strong>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Pembayaran: {order.payment_method.toUpperCase()} • {order.payment_status === 'paid' ? 'Lunas' : 'Belum Lunas'}
                </div>
              </div>
              <Link 
                href={`/supplier/pesanan/${order.id}`}
                className="btn btn-outline whitespace-nowrap"
              >
                Detail Pesanan <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

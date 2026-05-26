'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import { Loader2, ArrowLeft, PackageCheck, MapPin, AlertCircle, QrCode } from 'lucide-react'
import Link from 'next/link'

export default function SupplierOrderDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      loadOrder()
    }
  }, [id])

  const loadOrder = async () => {
    setError(null)
    setIsLoading(true)
    try {
      const res = await api.orders.get(id as string)
      setOrder(res.order)
    } catch (err: any) {
      console.error('Failed to load order:', err)
      setError(err.message || 'Gagal memuat detail pesanan.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleShipOrder = async () => {
    setIsProcessing(true)
    setError(null)
    try {
      await api.orders.ship(id as string)
      // Reload order to get updated status
      await loadOrder()
    } catch (err: any) {
      setError(err.message || 'Gagal memperbarui status pesanan.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (error || !order) return (
    <div className="card p-8 text-center text-red-600 flex flex-col items-center">
      <AlertCircle className="w-12 h-12 mb-4" />
      <h2 className="text-xl font-bold">Terjadi Kesalahan</h2>
      <p>{error}</p>
      <Link href="/supplier/pesanan" className="btn btn-outline mt-6">Kembali ke Daftar Pesanan</Link>
    </div>
  )

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'pending': return { text: 'Perlu Diproses', color: 'text-amber-800 bg-amber-100' }
      case 'processing': return { text: 'Sedang Dikemas', color: 'text-blue-800 bg-blue-100' }
      case 'shipped': return { text: 'Siap Diambil / Dikirim', color: 'text-purple-800 bg-purple-100' }
      case 'completed': return { text: 'Selesai', color: 'text-green-800 bg-green-100' }
      default: return { text: status, color: 'text-gray-800 bg-gray-100' }
    }
  }
  const statusInfo = getStatusDisplay(order.status)

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/supplier/pesanan" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Detail Pesanan</h1>
          <p className="text-sm text-gray-500 font-mono">#{order.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4 pb-4 border-b">
              <h2 className="text-lg font-bold">Status Pesanan</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.color}`}>
                {statusInfo.text}
              </span>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700">Daftar Produk</h3>
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{item.product_name}</p>
                    <p className="text-sm text-gray-500">{item.quantity} {item.unit} x Rp{item.unit_price.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="font-bold text-gray-900">
                    Rp{(item.quantity * item.unit_price).toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
              
              <div className="flex justify-between items-center pt-4 mt-4 border-t font-bold text-lg">
                <span>Total Pesanan</span>
                <span className="text-[var(--green-nature)]">Rp{order.total_price.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-gray-400" /> Informasi Pelanggan
            </h2>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-semibold text-gray-900 mb-1">{order.customer?.full_name}</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{order.delivery_address || 'Pelanggan akan mengambil di tempat (Ambil Sendiri)'}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Action Card based on Status */}
          <div className="card p-6">
            <h3 className="text-lg font-bold mb-4">Tindakan</h3>
            
            {order.status === 'pending' || order.status === 'processing' ? (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  Pastikan semua produk telah dikemas dengan baik sebelum menandai pesanan sebagai siap dikirim.
                </p>
                <button 
                  onClick={handleShipOrder}
                  disabled={isProcessing}
                  className="btn btn-primary btn-full flex items-center justify-center gap-2"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <PackageCheck className="w-5 h-5" />}
                  Tandai Siap Dikirim
                </button>
              </div>
            ) : order.status === 'shipped' ? (
              <div className="text-center">
                <div className="bg-green-50 text-green-800 p-3 rounded-lg mb-4 text-sm font-semibold flex items-center justify-center gap-2">
                  <PackageCheck className="w-5 h-5" /> Pesanan Siap
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Tunjukkan QR Code ini kepada pelanggan atau kurir saat mereka mengambil pesanan.
                </p>
                <div className="p-4 bg-white border border-gray-200 rounded-xl inline-block mx-auto mb-2">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${order.delivery_barcode || order.id}`} 
                    alt="Delivery QR Code"
                    className="w-32 h-32"
                  />
                </div>
                <p className="text-xs text-gray-400 font-mono">{order.delivery_barcode}</p>
              </div>
            ) : (
              <div className="text-center text-gray-500">
                Pesanan ini telah selesai. Tidak ada tindakan lebih lanjut.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

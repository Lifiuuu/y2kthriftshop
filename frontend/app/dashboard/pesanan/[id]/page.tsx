'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowLeft, CheckCircle, Package, Truck, CreditCard, MapPin, AlertCircle, ShoppingBag, Scan } from 'lucide-react'

// Dynamic import for MapPicker to avoid SSR issues with leaflet window object
const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Memuat peta...</div>
})

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isScanning, setIsScanning] = useState(false)

  const handleScanDelivery = () => {
    setIsScanning(true)
    setTimeout(() => {
      setIsScanning(false)
      setOrder(prev => {
        if (!prev) return prev
        return {
          ...prev,
          status: 'completed',
          payment_status: prev.payment_method === 'cod' ? 'paid' : prev.payment_status
        }
      })
    }, 1500)
  }

  useEffect(() => {
    if (id) {
      fetchOrderDetails()
    }
  }, [id])

  const fetchOrderDetails = async () => {
    try {
      const res = await api.orders.get(id)
      setOrder(res.order)
    } catch (err) {
      console.error('Failed to fetch order details', err)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="max-w-3xl mx-auto py-12 text-center text-gray-500">Memuat rincian pesanan...</div>
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto mt-12 p-8 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h1>
        <p className="text-gray-500 mb-6">ID pesanan mungkin salah atau sudah tidak tersedia.</p>
        <Link href="/dashboard/pesanan" className="btn btn-primary">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    )
  }

  // Calculate stepper state
  const isCancelled = (order.status as string) === 'cancelled'
  const isPaid = order.payment_status === 'paid'
  const isProcessing = order.status === 'processing' || order.status === 'shipped' || order.status === 'completed'
  const isShipped = order.status === 'shipped' || order.status === 'completed'
  const isCompleted = order.status === 'completed'

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/pesanan" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Rincian Pesanan</h1>
      </div>

      {isCancelled ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex gap-3 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Pesanan Dibatalkan</p>
            <p className="text-sm">Pesanan ini telah dibatalkan karena melewati batas waktu pembayaran atau dibatalkan oleh sistem.</p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4">Status Pesanan</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-10"></div>
            
            {/* Created */}
            <div className="flex flex-col items-center gap-2 bg-white px-2">
              <div className="w-10 h-10 rounded-full bg-[var(--green-nature)] text-white flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-gray-900">Dibuat</span>
            </div>

            {/* Paid */}
            <div className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isPaid ? 'bg-[var(--green-nature)] text-white' : 'bg-gray-200 text-gray-400'}`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold ${isPaid ? 'text-gray-900' : 'text-gray-400'}`}>Dibayar</span>
            </div>

            {/* Processing */}
            <div className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isProcessing ? 'bg-[var(--green-nature)] text-white' : 'bg-gray-200 text-gray-400'}`}>
                <Package className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold ${isProcessing ? 'text-gray-900' : 'text-gray-400'}`}>Dikemas</span>
            </div>

            {/* Shipped */}
            <div className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isShipped ? 'bg-[var(--green-nature)] text-white' : 'bg-gray-200 text-gray-400'}`}>
                <Truck className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold ${isShipped ? 'text-gray-900' : 'text-gray-400'}`}>Dikirim</span>
            </div>

            {/* Completed */}
            <div className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCompleted ? 'bg-[var(--green-nature)] text-white' : 'bg-gray-200 text-gray-400'}`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>Selesai</span>
            </div>
          </div>
        </div>
      )}

      {order.status === 'shipped' && (
        <div className="bg-white rounded-xl shadow-sm border border-[var(--green-nature)] p-6 mb-6 text-center">
          <div className="w-16 h-16 bg-[var(--green-mist)] rounded-full flex items-center justify-center mx-auto mb-4">
            <Scan className="w-8 h-8 text-[var(--green-nature)]" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Terima Pesanan</h2>
          <p className="text-sm text-gray-500 mb-6">Pindai barcode pada paket untuk mengonfirmasi penerimaan pesanan ini.</p>
          <button 
            onClick={handleScanDelivery}
            disabled={isScanning}
            className="btn btn-primary w-full max-w-sm mx-auto flex items-center justify-center gap-2"
          >
            {isScanning ? (
              <>
                <Scan className="w-5 h-5 animate-pulse" />
                Membuka Kamera...
              </>
            ) : (
              <>
                <Scan className="w-5 h-5" />
                Scan Barcode Penerimaan
              </>
            )}
          </button>
        </div>
      )}

      {order.status === 'shipped' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-[var(--green-nature)]"/> Lacak Pengiriman</h2>
          <div className="h-64 rounded-xl overflow-hidden border border-gray-200">
            <MapPicker 
              lat={order.store?.location_lat || 0}
              lng={order.store?.location_long || 0}
              onChange={() => {}} 
            />
          </div>
          <p className="text-sm text-gray-500 mt-3 text-center">Menampilkan lokasi estimasi kurir / titik awal toko.</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-gray-400"/> Alamat Pengiriman</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{order.delivery_address || 'Alamat tidak tersedia'}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Daftar Produk</h2>
        <div className="space-y-4">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between items-center border-b border-gray-50 pb-4 last:border-0 last:pb-0">
              <div>
                <p className="font-semibold text-gray-900">{item.product_name}</p>
                <p className="text-sm text-gray-500">{item.quantity} x Rp{item.unit_price.toLocaleString('id-ID')} / {item.unit}</p>
              </div>
              <p className="font-semibold text-gray-700">Rp{(item.quantity * item.unit_price).toLocaleString('id-ID')}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Rincian Pembayaran</h2>
        
        <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">
          <div className="flex justify-between">
            <span>Metode Pembayaran</span>
            <span className="font-semibold uppercase text-gray-900">{order.payment_method}</span>
          </div>
          <div className="flex justify-between">
            <span>Subtotal Produk</span>
            <span>Rp{(order.total_price - order.delivery_fee).toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between">
            <span>Ongkos Kirim</span>
            <span>Rp{order.delivery_fee.toLocaleString('id-ID')}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center text-lg font-bold">
          <span>Total Tagihan</span>
          <span className="text-[var(--amber-sun)]">Rp{order.total_price.toLocaleString('id-ID')}</span>
        </div>
      </div>

      {!isPaid && !isCancelled && (
        <div className="sticky bottom-4 left-0 right-0 max-w-3xl mx-auto">
          <button 
            className="w-full btn btn-primary py-4 text-lg shadow-lg"
            onClick={() => {
              // Trigger payment flow here
              alert('Redirecting to payment gateway...')
            }}
          >
            Bayar Sekarang
          </button>
        </div>
      )}

    </div>
  )
}

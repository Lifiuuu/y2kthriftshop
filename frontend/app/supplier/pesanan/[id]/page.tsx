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
      <div className="flex items-center gap-4 mb-8">
        <Link href="/supplier/pesanan" className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-slate-100 hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Invoice Pesanan</h1>
          <p className="text-sm text-slate-500 font-mono mt-0.5">#{order.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Invoice Receipt Style */}
          <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-slate-100 shadow-[0_10px_40px_rgb(0,0,0,0.03)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--green-nature)] to-emerald-300"></div>
            
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 pb-8 border-b border-dashed border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Status Pesanan</p>
                <div className="inline-flex items-center gap-2">
                  <span className={`px-4 py-1.5 rounded-xl text-sm font-bold ${statusInfo.color} shadow-sm`}>
                    {statusInfo.text}
                  </span>
                </div>
              </div>
              <div className="text-left md:text-right">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Tanggal Pesanan</p>
                <p className="font-semibold text-slate-700">{new Date(order.created_at || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </div>

            <div className="py-8">
              <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-wider">Rincian Pembelian</h3>
              <div className="space-y-4">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0 group">
                    <div className="flex-1">
                      <p className="font-bold text-slate-800 text-lg group-hover:text-[var(--green-nature)] transition-colors">{item.product_name}</p>
                      <p className="text-sm font-medium text-slate-500 mt-1">{item.quantity} {item.unit} × Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.unit_price)}</p>
                    </div>
                    <div className="font-black text-slate-800 text-lg">
                      Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.quantity * item.unit_price)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between items-end pt-8 mt-4 border-t-2 border-slate-100">
                <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Tagihan</span>
                <span className="text-3xl font-black text-[var(--green-nature)]">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-6">
              <MapPin className="w-4 h-4 text-emerald-500" /> Pengiriman
            </h2>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <p className="font-bold text-slate-800 mb-2">{order.customer?.full_name}</p>
              <p className="text-sm font-medium text-slate-600 leading-relaxed whitespace-pre-wrap">{order.delivery_address || 'Pelanggan akan mengambil di tempat (Ambil Sendiri)'}</p>
            </div>
          </div>

          {/* Action Card based on Status */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">Tindakan</h3>
            
            {order.status === 'pending' || order.status === 'processing' ? (
              <div className="text-center">
                <p className="text-sm font-medium text-slate-600 mb-6 leading-relaxed">
                  Pastikan semua produk telah dikemas dengan baik sebelum menandai pesanan sebagai siap dikirim.
                </p>
                <button 
                  onClick={handleShipOrder}
                  disabled={isProcessing}
                  className="w-full py-4 bg-[var(--green-nature)] hover:bg-[#11733a] text-white font-bold rounded-2xl shadow-lg shadow-green-900/20 transition-all active:scale-95 flex items-center justify-center gap-3 text-lg"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <PackageCheck className="w-6 h-6" />}
                  Tandai Siap
                </button>
              </div>
            ) : order.status === 'shipped' ? (
              <div className="text-center">
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center justify-center gap-2 shadow-inner">
                  <PackageCheck className="w-5 h-5" /> Pesanan Siap Diambil
                </div>
                <p className="text-sm font-medium text-slate-600 mb-6 leading-relaxed">
                  Tunjukkan QR Code ini kepada pelanggan atau kurir saat mereka mengambil pesanan.
                </p>
                <div className="p-4 bg-white border-2 border-slate-100 rounded-3xl shadow-sm inline-block mx-auto mb-4 hover:border-emerald-200 transition-colors">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${order.delivery_barcode || order.id}`} 
                    alt="Delivery QR Code"
                    className="w-40 h-40"
                  />
                </div>
                <p className="text-sm font-mono font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg inline-block">{order.delivery_barcode}</p>
              </div>
            ) : (
              <div className="text-center">
                <div className="bg-slate-50 text-slate-500 p-6 rounded-2xl font-semibold border border-slate-100">
                  Pesanan ini telah selesai.
                </div>
              </div>
            )}
            
            {/* Print Button Utility */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <button onClick={() => window.print()} className="w-full py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl transition-all border border-slate-200 flex items-center justify-center gap-2 hover:shadow-sm">
                Cetak Invoice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

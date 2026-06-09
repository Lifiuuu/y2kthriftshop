'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import {
  formatPaymentMethod,
  getProductSubtotal,
  getSupplierGrossIncome,
  getSupplierNetIncome,
  getSupplierPlatformFee,
} from '@/lib/orderPricing'
import { Loader2, ArrowLeft, PackageCheck, MapPin, AlertCircle, QrCode, Gavel, Truck } from 'lucide-react'
import Link from 'next/link'
import nextDynamic from 'next/dynamic'
import { supabase } from '@/lib/supabase'

// Dynamic import for DeliveryMap
const DeliveryMap = nextDynamic(() => import('@/components/DeliveryMap'), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Memuat peta...</div>
})

export default function SupplierOrderDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [customerLocation, setCustomerLocation] = useState<{lat: number, lng: number} | null>(null)

  useEffect(() => {
    if (id) {
      loadOrder()
    }
  }, [id])

  // Fetch customer location for regular orders
  useEffect(() => {
    if (order && order.source !== 'bidding') {
      const fetchLocation = async () => {
        try {
          const { data } = await supabase
            .from('user_addresses')
            .select('latitude, longitude')
            .eq('user_id', order.customer_id)
            .eq('full_address', order.delivery_address)
            .single()
          
          if (data && data.latitude && data.longitude) {
            setCustomerLocation({ lat: Number(data.latitude), lng: Number(data.longitude) })
          }
        } catch (e) {
          console.error('Failed to fetch user address coords', e)
        }
      }
      fetchLocation()
    }
  }, [order])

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

  const getStatusDisplay = (order: Order) => {
    switch (order.status) {
      case 'pending': return { text: 'Menunggu Pembayaran', color: 'text-amber-800 bg-amber-100' }
      case 'processing': return { text: 'Sedang Dikemas', color: 'text-blue-800 bg-blue-100' }
      case 'shipped': return { text: 'Siap Diambil / Dikirim', color: 'text-purple-800 bg-purple-100' }
      case 'completed': return { text: 'Selesai', color: 'text-green-800 bg-green-100' }
      case 'komplain': return { text: 'Komplain Customer', color: 'text-red-800 bg-red-100' }
      case 'refunded': return { text: 'Dikembalikan', color: 'text-gray-800 bg-gray-100' }
      default: return { text: order.status, color: 'text-gray-800 bg-gray-100' }
    }
  }
  const statusInfo = getStatusDisplay(order)

  const deliveryFee = Number(order.delivery_fee) || 0
  const adminFee = Number(order.admin_fee) || 0
  const serviceFee = Number(order.service_fee) || 0

  const subtotal = getProductSubtotal(order)
  const grossIncome = getSupplierGrossIncome(order)
  const supplierPlatformFee = getSupplierPlatformFee(order)
  const netIncome = getSupplierNetIncome(order)

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8 print:hidden">
        <Link href="/supplier/pesanan" className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white border border-slate-100 hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Invoice Pesanan</h1>
          <p className="text-sm text-slate-500 font-mono mt-0.5">#{order.id}</p>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* INVOICE CARD */}
        <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-slate-100 shadow-[0_10px_40px_rgb(0,0,0,0.03)] relative overflow-hidden print:shadow-none print:border-none print:pt-4 print:px-0 print:overflow-visible">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--green-nature)] to-emerald-300 print:hidden"></div>
          
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 pb-8 border-b border-dashed border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 print:text-black">Status Pesanan</p>
              <div className="inline-flex items-center gap-2">
                <span className={`px-4 py-1.5 rounded-xl text-sm font-bold ${statusInfo.color} shadow-sm print:border print:border-black print:text-black print:bg-white print:shadow-none`}>
                  {statusInfo.text}
                </span>
              </div>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">Tanggal Pesanan / ID</p>
              <p className="font-semibold text-slate-700 print:text-black">{new Date(order.created_at || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              <p className="text-sm font-mono text-slate-500 print:text-black mt-1">#{order.id.split('-')[0]}</p>
            </div>
          </div>

          <div className="flex flex-col gap-8 py-8 border-b border-slate-50 print:border-gray-200">
            {/* Barcode (only if shipped/completed) */}
            {(order.status === 'shipped' || order.status === 'completed') && order.delivery_barcode && (
              <div className="flex flex-col items-center justify-center w-full">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 print:text-black text-center">Barcode Pengiriman</h2>
                <div className="p-3 bg-white border-2 border-slate-100 rounded-2xl shadow-sm inline-block print:border-black print:shadow-none">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${order.delivery_barcode}`} 
                    alt="Delivery QR Code"
                    className="w-32 h-32 md:w-40 md:h-40"
                  />
                </div>
              </div>
            )}

            {/* Map tracking section (Lacak Pengiriman) */}
            {order.status === 'shipped' && (
              <div className="mb-8">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-4 print:text-black">
                  <Truck className="w-4 h-4 text-emerald-500 print:hidden" /> Lacak Pengiriman
                </h2>
                <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100 print:hidden">
                  <div className="h-64 rounded-xl overflow-hidden border border-gray-200 bg-white">
                    <DeliveryMap 
                      startLat={Number(order.store?.location_lat || 0)} 
                      startLng={Number(order.store?.location_long || 0)}
                      endLat={order.source === 'bidding' && order.bid?.request?.location_lat ? Number(order.bid.request.location_lat) : customerLocation?.lat}
                      endLng={order.source === 'bidding' && order.bid?.request?.location_long ? Number(order.bid.request.location_long) : customerLocation?.lng}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-3 mb-1 text-center font-medium">
                    {order.source === 'bidding' && order.bid?.request?.location_lat 
                      ? 'Menampilkan rute animasi dari lokasi Anda ke tujuan.' 
                      : customerLocation
                        ? 'Menampilkan rute animasi dari lokasi Anda ke alamat pembeli.'
                        : 'Menampilkan lokasi Anda.'}
                  </p>
                </div>
              </div>
            )}

            {/* Customer Info */}
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-4 print:text-black">
                <MapPin className="w-4 h-4 text-emerald-500 print:hidden" /> Kepada (Pengiriman)
              </h2>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 print:bg-white print:border-black print:border-2">
                <p className="font-bold text-slate-800 mb-2 print:text-black">{order.customer?.full_name}</p>
                <p className="text-sm font-medium text-slate-600 leading-relaxed whitespace-pre-wrap print:text-black">{order.delivery_address || 'Pelanggan akan mengambil di tempat (Ambil Sendiri)'}</p>
              </div>
            </div>

            {/* Auction / Bidding details if applicable */}
            {order.source === 'bidding' && order.bid && order.bid.request && (
              <div>
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-4 print:text-black">
                  <Gavel className="w-4 h-4 text-amber-500 print:hidden" /> Informasi Lelang (Penawaran)
                </h2>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 print:bg-white print:border-black print:border-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Komoditas Dilelang</p>
                      <p className="font-bold text-slate-800 text-base">{order.bid.request.item_name}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Kebutuhan Volume</p>
                      <p className="font-bold text-slate-800 text-base">{order.bid.request.volume}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Harga Satuan (Bid)</p>
                      <p className="font-bold text-amber-600 text-base">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.bid.bid_price)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mb-1">Catatan Penawaran</p>
                      <p className="font-bold text-slate-800 whitespace-pre-wrap">{order.bid.notes || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="py-8">
            <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-wider print:text-black">Detail Pesanan</h3>
            <div className="space-y-4">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0 group print:border-gray-200">
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-lg group-hover:text-[var(--green-nature)] transition-colors print:text-black">{item.product_name}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 print:text-black">{Number(item.quantity)} {item.unit} × Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.unit_price)}</p>
                  </div>
                  <div className="font-black text-slate-800 text-lg print:text-black">
                    Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.quantity * item.unit_price)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between items-center pt-6 mt-4 border-t border-slate-100 print:border-black">
              <span className="text-sm font-medium text-slate-500 print:text-black">Metode Pembayaran</span>
              <span className="font-bold text-slate-700 print:text-black">{formatPaymentMethod(order.payment_method, order.xendit_payment_channel)}</span>
            </div>
            
            <div className="flex justify-between items-center pt-3">
              <span className="text-sm font-medium text-slate-500 print:text-black">Status Pembayaran</span>
              <span className={`font-bold uppercase ${
                  order.payment_method === 'cod' ? (
                      order.status === 'completed' ? 'text-emerald-600 print:text-black' : 'text-blue-600 print:text-black'
                  ) : (
                      order.payment_status === 'paid' ? 'text-emerald-600 print:text-black' : 'text-amber-600 print:text-black'
                  )
              }`}>
                {order.payment_method === 'cod' ? (
                  order.status === 'completed' ? 'Lunas (Completed)' : 'Pembayaran COD'
                ) : (
                  order.payment_status === 'paid' ? 'Lunas (Completed)' : 'Belum Lunas (Pending)'
                )}
              </span>
            </div>

            <div className="flex justify-between items-center pt-3">
              <span className="text-sm font-medium text-slate-500 print:text-black">Subtotal Produk</span>
              <span className="font-bold text-slate-700 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center pt-3">
              <span className="text-sm font-medium text-slate-500 print:text-black">Ongkos Kirim</span>
              <span className="font-bold text-slate-700 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(deliveryFee)}</span>
            </div>

            {adminFee > 0 && (
              <div className="flex justify-between items-center pt-3">
                <span className="text-sm font-medium text-slate-500 print:text-black">Biaya Admin (Platform)</span>
                <span className="font-bold text-slate-700 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(adminFee)}</span>
              </div>
            )}

            {serviceFee > 0 && (
              <div className="flex justify-between items-center pt-3">
                <span className="text-sm font-medium text-slate-500 print:text-black">Biaya Layanan</span>
                <span className="font-bold text-slate-700 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(serviceFee)}</span>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 mt-2 border-t border-slate-50 print:border-gray-200">
              <span className="text-sm font-bold text-slate-600 print:text-black">Total Tagihan Customer</span>
              <span className="font-bold text-slate-800 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</span>
            </div>

            <div className="flex justify-between items-center pt-4 mt-2 border-t border-slate-50 print:border-gray-200">
              <span className="text-sm font-bold text-slate-600 print:text-black">Pendapatan Kotor (Produk + Ongkir)</span>
              <span className="font-bold text-slate-800 print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(grossIncome)}</span>
            </div>

            {supplierPlatformFee > 0 && (
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-medium text-slate-500 print:text-black">Potongan Platform (1% Produk)</span>
                <span className="font-bold text-red-600 print:text-black">- Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(supplierPlatformFee)}</span>
              </div>
            )}

            <div className="flex justify-between items-end pt-4 mt-4 border-t-2 border-slate-100 print:border-black">
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider print:text-black">Pendapatan Bersih Anda</span>
              <span className="text-3xl font-black text-[var(--green-nature)] print:text-black">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(netIncome)}</span>
            </div>
            
            {/* Refund details if exists */}
            {order.refund && (
              <div className="mt-8 bg-red-50 border border-red-200 rounded-xl p-6">
                <h2 className="font-bold text-red-900 mb-3 flex items-center gap-2"><AlertCircle className="w-5 h-5" /> Informasi Komplain & Refund</h2>
                <div className="space-y-2 text-sm text-red-800">
                  <p><span className="font-semibold">Alasan Customer:</span> {order.refund.reason}</p>
                  <p><span className="font-semibold">Jumlah Refund:</span> Rp {new Intl.NumberFormat('id-ID').format(order.refund.amount)}</p>
                  <p><span className="font-semibold">Status:</span>
                    <span className="ml-1 font-bold uppercase">
                      {order.refund.status === 'pending' ? 'Menunggu Keputusan Admin' : order.refund.status === 'approved' ? 'Disetujui (Dana Dikembalikan)' : 'Gagal / Ditolak'}
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ACTION CARD - hidden in print */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] print:hidden">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6 text-center">Tindakan Penjual</h3>
          
          {order.status === 'pending' ? (
              <div className="text-center max-w-md mx-auto">
                {order.payment_method !== 'cod' ? (
                  <div className="bg-amber-50 border border-amber-100 text-amber-800 p-5 rounded-2xl text-sm font-semibold">
                    <p className="font-bold mb-1">Menunggu Pembayaran Xendit</p>
                    <p className="text-amber-700">Customer akan diarahkan ke halaman pembayaran Xendit. Pesanan akan otomatis diproses setelah pembayaran berhasil dikonfirmasi melalui webhook.</p>
                  </div>
                ) : (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-slate-600 mb-6 leading-relaxed">
                      Pesanan COD. Pesanan ini sudah otomatis dalam proses pengemasan.
                    </p>
                  </div>
                )}
              </div>
          ) : order.status === 'processing' ? (
              <div className="text-center max-w-md mx-auto">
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
              <div className="text-center max-w-md mx-auto">
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center justify-center gap-2 shadow-inner">
                  <PackageCheck className="w-5 h-5" /> Pesanan Siap Diambil / Sedang Dikirim
                </div>
                <p className="text-sm font-medium text-slate-600 mb-2 leading-relaxed">
                  Silakan cetak invoice dan tempelkan di paket Anda.
                </p>
                <p className="text-sm font-medium text-slate-500 mb-6 leading-relaxed">
                  QR Code pada invoice dapat digunakan pelanggan untuk memindai penerimaan barang.
                </p>
              </div>
          ) : order.status === 'komplain' ? (
              <div className="text-center max-w-md mx-auto">
                <div className="bg-orange-50 text-orange-700 p-6 rounded-2xl font-semibold border border-orange-200 shadow-sm">
                  Pesanan sedang ditangguhkan. Admin AgriDirect sedang meninjau komplain dan pengajuan pengembalian dana dari Customer.
                </div>
              </div>
          ) : order.status === 'refunded' ? (
              <div className="text-center max-w-md mx-auto">
                <div className="bg-red-50 text-red-700 p-6 rounded-2xl font-semibold border border-red-200 shadow-sm">
                  Pesanan dibatalkan dan dana telah dikembalikan ke Customer karena komplain disetujui.
                </div>
              </div>
          ) : order.status === 'cancelled' ? (
              <div className="text-center max-w-md mx-auto">
                <div className="bg-red-50 text-red-700 p-6 rounded-2xl font-semibold border border-red-200 shadow-sm">
                  Pesanan ini telah dibatalkan.
                </div>
              </div>
          ) : (
              <div className="text-center max-w-md mx-auto">
                <div className="bg-slate-50 text-slate-500 p-6 rounded-2xl font-semibold border border-slate-100">
                  Pesanan ini telah selesai.
                </div>
              </div>
          )}
          
          {/* Print Button Utility */}
          {(order.status === 'shipped' || order.status === 'completed') && (
            <div className="mt-8 pt-6 border-t border-slate-100 max-w-md mx-auto">
              <button onClick={() => window.print()} className="w-full py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl transition-all border border-slate-200 flex items-center justify-center gap-2 hover:shadow-sm">
                Cetak Invoice (Resi)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

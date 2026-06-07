'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import Link from 'next/link'
import nextDynamic from 'next/dynamic'
import { Html5Qrcode } from 'html5-qrcode'
import { ArrowLeft, CheckCircle, Package, Truck, CreditCard, MapPin, AlertCircle, ShoppingBag, Scan, X } from 'lucide-react'

// Dynamic import for MapPicker to avoid SSR issues with leaflet window object
const MapPicker = nextDynamic(() => import('@/components/MapPicker'), {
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
  const [scanError, setScanError] = useState<string | null>(null)
  const [scannerInstance, setScannerInstance] = useState<Html5Qrcode | null>(null)
  const [cameras, setCameras] = useState<{ id: string, label: string }[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>("")
  
  const [timeLeft, setTimeLeft] = useState<string | null>(null)
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    if (!order || order.status !== 'pending' || order.payment_status === 'paid') return;

    const createdAtStr = (order as any).created_at;
    if (!createdAtStr) return;

    const createdAt = new Date(createdAtStr).getTime();
    const deadline = createdAt + 24 * 60 * 60 * 1000;

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = deadline - now;

      if (distance <= 0) {
        setIsExpired(true);
        setTimeLeft('00:00:00');
        clearInterval(timerId);
      } else {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        const formatZero = (num: number) => num.toString().padStart(2, '0');
        setTimeLeft(`${formatZero(hours)}:${formatZero(minutes)}:${formatZero(seconds)}`);
      }
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);
  }, [order]);

  useEffect(() => {
    let instance: Html5Qrcode | null = null

    if (isScanning) {
      const initScanner = async () => {
        try {
          let currentCamId = selectedCameraId
          if (!currentCamId) {
            const devices = await Html5Qrcode.getCameras()
            if (devices && devices.length > 0) {
              setCameras(devices.map(d => ({ id: d.id, label: d.label })))
              currentCamId = devices.length > 1 ? devices[devices.length - 1].id : devices[0].id
              setSelectedCameraId(currentCamId)
            }
          }

          const html5QrCode = new Html5Qrcode("reader")
          instance = html5QrCode
          setScannerInstance(html5QrCode)
          
          const cameraConfig = currentCamId ? { deviceId: { exact: currentCamId } } : { facingMode: "environment" }
          
          await html5QrCode.start(
            cameraConfig,
            { fps: 10, qrbox: { width: 250, height: 250 } },
            async (decodedText) => {
              // Success callback
              if (html5QrCode.isScanning) {
                await html5QrCode.stop()
              }
              html5QrCode.clear()
              setIsScanning(false)
              setScannerInstance(null)
              
              submitBarcode(decodedText)
            },
            (errorMessage) => {
              // Ignore background scan errors
            }
          )
        } catch (err: any) {
          console.error("Camera error:", err)
          setScanError('Gagal mengakses kamera. Pastikan Anda telah memberikan izin kamera.')
        }
      }
      
      setTimeout(initScanner, 100)
    }

    return () => {
      if (instance && instance.isScanning) {
        instance.stop().then(() => instance!.clear()).catch(console.error)
      }
    }
  }, [isScanning, selectedCameraId])

  const handleScanDelivery = () => {
    setScanError(null)
    setIsScanning(true)
  }

  const handleCancelScan = async () => {
    if (scannerInstance && scannerInstance.isScanning) {
      await scannerInstance.stop()
      scannerInstance.clear()
    }
    setScannerInstance(null)
    setIsScanning(false)
    setScanError(null)
  }

  const submitBarcode = async (barcode: string) => {
    try {
      setIsLoading(true)
      const res: any = await api.orders.scanBarcode(barcode)
      setOrder(res.order)
      alert('Pesanan berhasil diterima!')
    } catch (err: any) {
      setScanError(err.message || 'Barcode tidak valid atau tidak sesuai dengan pesanan ini.')
    } finally {
      setIsLoading(false)
    }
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
        <div className="glass-panel rounded-3xl border-0 shadow-sm p-6 md:p-8 mb-6">
          <h2 className="font-extrabold text-xl text-slate-800 mb-8 border-b border-gray-100 pb-4">Status Pesanan</h2>
          <div className="relative pl-4 space-y-8">
            {/* Vertical Line */}
            <div className="absolute left-[33px] top-4 bottom-4 w-0.5 border-l-2 border-dashed border-gray-200 -z-10"></div>
            
            {/* Created */}
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 z-10">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                {!isPaid && !isCancelled && !order.payment_receipt_url && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
              </div>
              <div className="pt-1">
                <span className="text-sm font-extrabold text-slate-900 block">Pesanan Dibuat</span>
                <span className="text-xs font-semibold text-gray-500">
                  {order.payment_receipt_url ? 'Bukti pembayaran terkirim' : 'Menunggu pembayaran'}
                </span>
              </div>
            </div>

            {/* Paid */}
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${isPaid ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                  <CreditCard className="w-5 h-5" />
                </div>
                {isPaid && !isProcessing && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
              </div>
              <div className="pt-1">
                <span className={`text-sm font-extrabold block ${isPaid ? 'text-slate-900' : 'text-gray-400'}`}>Pembayaran Diterima</span>
                <span className={`text-xs font-semibold ${isPaid ? 'text-gray-500' : 'text-gray-400'}`}>{isPaid ? 'Pembayaran berhasil diverifikasi' : 'Menunggu verifikasi'}</span>
              </div>
            </div>

            {/* Processing */}
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${isProcessing ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                  <Package className="w-5 h-5" />
                </div>
                {isProcessing && !isShipped && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
              </div>
              <div className="pt-1">
                <span className={`text-sm font-extrabold block ${isProcessing ? 'text-slate-900' : 'text-gray-400'}`}>Pesanan Dikemas</span>
                <span className={`text-xs font-semibold ${isProcessing ? 'text-gray-500' : 'text-gray-400'}`}>{isProcessing ? 'Supplier sedang menyiapkan pesanan' : 'Menunggu proses supplier'}</span>
              </div>
            </div>

            {/* Shipped */}
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${isShipped ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                  <Truck className="w-5 h-5" />
                </div>
                {isShipped && !isCompleted && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
              </div>
              <div className="pt-1">
                <span className={`text-sm font-extrabold block ${isShipped ? 'text-slate-900' : 'text-gray-400'}`}>Dalam Perjalanan</span>
                <span className={`text-xs font-semibold ${isShipped ? 'text-gray-500' : 'text-gray-400'}`}>{isShipped ? 'Pesanan sedang dikirim ke alamat Anda' : 'Menunggu pengiriman'}</span>
              </div>
            </div>

            {/* Completed */}
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${isCompleted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                  <CheckCircle className="w-5 h-5" />
                </div>
                {isCompleted && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
              </div>
              <div className="pt-1">
                <span className={`text-sm font-extrabold block ${isCompleted ? 'text-slate-900' : 'text-gray-400'}`}>Pesanan Selesai</span>
                <span className={`text-xs font-semibold ${isCompleted ? 'text-emerald-600' : 'text-gray-400'}`}>{isCompleted ? 'Pesanan telah diterima dengan baik' : 'Menunggu konfirmasi penerimaan'}</span>
              </div>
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
          {isScanning ? (
            <div className="w-full max-w-sm mx-auto">
              <div id="reader" className="w-full rounded-xl overflow-hidden mb-4 bg-black"></div>
              {cameras.length > 1 && (
                <div className="mb-4 text-left">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Kamera</label>
                  <select 
                    value={selectedCameraId}
                    onChange={(e) => setSelectedCameraId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-[var(--green-nature)] focus:border-[var(--green-nature)] outline-none"
                  >
                    {cameras.map(cam => (
                      <option key={cam.id} value={cam.id}>{cam.label || `Kamera ${cam.id.substring(0, 5)}...`}</option>
                    ))}
                  </select>
                </div>
              )}
              {scanError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex gap-2 mb-4 text-sm text-left">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{scanError}</p>
                </div>
              )}
              <button 
                onClick={handleCancelScan}
                className="btn w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700"
              >
                <X className="w-5 h-5" />
                Batal / Tutup Kamera
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-6">Pindai barcode pada paket untuk mengonfirmasi penerimaan pesanan ini.</p>
              {scanError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex gap-2 mb-4 text-sm text-left max-w-sm mx-auto">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{scanError}</p>
                </div>
              )}
              <button 
                onClick={handleScanDelivery}
                className="btn btn-primary w-full max-w-sm mx-auto flex items-center justify-center gap-2"
              >
                <Scan className="w-5 h-5" />
                Scan Barcode Penerimaan
              </button>
            </>
          )}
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
                <p className="text-sm text-gray-500">{Number(item.quantity)} x Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.unit_price)} / {item.unit}</p>
              </div>
              <p className="font-semibold text-gray-700">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(item.quantity * item.unit_price)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Rincian Pembayaran</h2>
        
        <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">
          <div className="flex justify-between">
            <span>Metode Pembayaran</span>
            <span className="font-semibold uppercase text-gray-900">{order.payment_method === 'cod' ? 'Bayar di Tempat (COD)' : order.payment_method}</span>
          </div>
          <div className="flex justify-between">
            <span>Status Pembayaran</span>
            <span className={`font-semibold uppercase ${order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
              {order.payment_status === 'paid' ? 'Lunas (Completed)' : 'Belum Lunas (Pending)'}
            </span>
          </div>
          {order.delivery_time && (
            <div className="flex justify-between">
              <span>Waktu Pengiriman</span>
              <span className="font-bold text-gray-900 text-right">{order.delivery_time}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Subtotal Produk</span>
            <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price - order.delivery_fee)}</span>
          </div>
          <div className="flex justify-between">
            <span>Ongkos Kirim</span>
            <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.delivery_fee)}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center text-lg font-bold">
          <span>Total Tagihan</span>
          <span className="text-[var(--amber-sun)]">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</span>
        </div>
        
        {timeLeft && order.status === 'pending' && order.payment_method !== 'cod' && !order.payment_receipt_url && (
          <div className={`mt-4 pt-4 border-t border-gray-100 text-center font-bold text-sm ${isExpired ? 'text-red-600' : 'text-orange-600'}`}>
            {isExpired ? 'Waktu pembayaran telah kedaluwarsa' : `Selesaikan pembayaran dalam: ${timeLeft}`}
          </div>
        )}
      </div>

      {!isCancelled && (
        <div className="sticky bottom-4 left-0 right-0 max-w-3xl mx-auto z-10">
          {(order.status === 'pending' && order.payment_method !== 'cod') ? (
            order.payment_receipt_url ? (
              <div className="w-full bg-amber-100 text-amber-700 font-bold text-center py-4 rounded-xl shadow-lg border border-amber-200">
                Menunggu Konfirmasi Toko
              </div>
            ) : isExpired ? (
              <button 
                disabled
                className="w-full btn bg-gray-300 text-gray-500 cursor-not-allowed py-4 text-lg shadow-lg flex items-center justify-center rounded-xl font-bold"
              >
                Bayar Sekarang
              </button>
            ) : (
              <Link 
                href={`/dashboard/pesanan/${order.id}/bayar`}
                className="w-full btn btn-primary py-4 text-lg shadow-lg flex items-center justify-center"
              >
                Bayar Sekarang
              </Link>
            )
          ) : (
            <div className="w-full bg-[#E8F5E9] text-green-700 font-bold text-center py-4 rounded-xl shadow-lg border border-green-200">
              {order.status === 'completed' ? 'Pesanan Selesai' : order.status === 'shipped' ? 'Pesanan Dalam Perjalanan' : 'Pesanan Sedang Diproses'}
            </div>
          )}
        </div>
      )}

    </div>
  )
}

'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order, ComplaintPayload } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { formatPaymentMethod, getProductSubtotal } from '@/lib/orderPricing'
import Link from 'next/link'
import nextDynamic from 'next/dynamic'
import { Html5Qrcode } from 'html5-qrcode'
import {
  ArrowLeft, CheckCircle, Package, Truck, CreditCard, MapPin,
  AlertCircle, ShoppingBag, Scan, X, RefreshCw, MessageSquare,
  AlertTriangle, DollarSign, Loader2, Gavel
} from 'lucide-react'

// Dynamic import for MapPicker to avoid SSR issues with leaflet
const MapPicker = nextDynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Memuat peta...</div>
})

// Dynamic import for DeliveryMap
const DeliveryMap = nextDynamic(() => import('@/components/DeliveryMap'), {
  ssr: false,
  loading: () => <div className="h-64 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Memuat peta...</div>
})

// ── Bank/E-Wallet options ─────────────────────────────────────────────────────
const BANK_OPTIONS = [
  { code: 'BCA', name: 'Bank BCA' },
  { code: 'BRI', name: 'Bank BRI' },
  { code: 'BNI', name: 'Bank BNI' },
  { code: 'MANDIRI', name: 'Bank Mandiri' },
  { code: 'BSI', name: 'Bank Syariah Indonesia' },
  { code: 'DANA', name: 'DANA (E-Wallet)' },
  { code: 'OVO', name: 'OVO (E-Wallet)' },
  { code: 'GOPAY', name: 'GoPay (E-Wallet)' },
  { code: 'SHOPEEPAY', name: 'ShopeePay (E-Wallet)' },
]

export default function OrderDetailPage() {
  const params  = useParams()
  const router  = useRouter()
  const id      = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isScanning, setIsScanning] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scannerInstance, setScannerInstance] = useState<Html5Qrcode | null>(null)
  const [cameras, setCameras] = useState<{ id: string, label: string }[]>([])
  const [selectedCameraId, setSelectedCameraId] = useState<string>("")

  const [timeLeft, setTimeLeft] = useState<string | null>(null)
  const [isExpired, setIsExpired] = useState(false)

  // Release funds state
  const [isReleasingFunds, setIsReleasingFunds] = useState(false)
  const [releaseFundsError, setReleaseFundsError] = useState<string | null>(null)

  // Complaint/refund modal state
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false)
  const [complaintReason, setComplaintReason] = useState('')
  const [bankCode, setBankCode] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountName, setAccountName] = useState('')
  const [complaintError, setComplaintError] = useState<string | null>(null)
  const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false)

  const [scannedCodBarcode, setScannedCodBarcode] = useState<string | null>(null)
  const [isProcessingCod, setIsProcessingCod] = useState(false)

  const [customerLocation, setCustomerLocation] = useState<{lat: number, lng: number} | null>(null)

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

  // ── Payment countdown timer ───────────────────────────────────────────────
  useEffect(() => {
    if (!order || order.status !== 'pending' || order.payment_status === 'paid') return

    const createdAtStr = (order as any).created_at
    if (!createdAtStr) return

    const createdAt = new Date(createdAtStr).getTime()
    const deadline  = createdAt + 24 * 60 * 60 * 1000

    const updateTimer = () => {
      const now      = new Date().getTime()
      const distance = deadline - now

      if (distance <= 0) {
        setIsExpired(true)
        setTimeLeft('00:00:00')
        clearInterval(timerId)
      } else {
        const hours   = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((distance % (1000 * 60)) / 1000)
        const fmt     = (n: number) => n.toString().padStart(2, '0')
        setTimeLeft(`${fmt(hours)}:${fmt(minutes)}:${fmt(seconds)}`)
      }
    }

    updateTimer()
    const timerId = setInterval(updateTimer, 1000)
    return () => clearInterval(timerId)
  }, [order])

  // ── QR Scanner ───────────────────────────────────────────────────────────
  useEffect(() => {
    let instance: Html5Qrcode | null = null
    let timerId: NodeJS.Timeout
    let isUnmounted = false

    if (isScanning) {
      const initScanner = async () => {
        try {
          let currentCamId = selectedCameraId
          if (!currentCamId) {
            const devices = await Html5Qrcode.getCameras()
            if (isUnmounted) return
            if (devices && devices.length > 0) {
              setCameras(devices.map(d => ({ id: d.id, label: d.label })))
              currentCamId = devices.length > 1 ? devices[devices.length - 1].id : devices[0].id
              setSelectedCameraId(currentCamId)
            }
          }

          const html5QrCode = new Html5Qrcode('reader')
          instance = html5QrCode
          setScannerInstance(html5QrCode)

          const cameraConfig = currentCamId ? { deviceId: { exact: currentCamId } } : { facingMode: 'environment' }

          await html5QrCode.start(
            cameraConfig,
            { fps: 10 }, 
            (decodedText) => {
              if (html5QrCode.isScanning) {
                html5QrCode.stop().then(() => {
                  html5QrCode.clear()
                  setIsScanning(false)
                  setScannerInstance(null)
                  submitBarcode(decodedText)
                }).catch((e) => {
                  console.error('Stop error:', e)
                  setIsScanning(false)
                  setScannerInstance(null)
                  submitBarcode(decodedText)
                })
              } else {
                setIsScanning(false)
                setScannerInstance(null)
                submitBarcode(decodedText)
              }
            },
            () => {}
          )
          
          if (isUnmounted && html5QrCode.isScanning) {
            html5QrCode.stop().then(() => html5QrCode.clear()).catch(console.error)
          }
        } catch (err: any) {
          if (!isUnmounted) setScanError('Gagal mengakses kamera. Pastikan Anda telah memberikan izin kamera.')
        }
      }
      timerId = setTimeout(initScanner, 100)
    }
    return () => {
      isUnmounted = true
      if (timerId) clearTimeout(timerId)
      if (instance && instance.isScanning) {
        instance.stop().then(() => instance!.clear()).catch(console.error)
      } else if (instance) {
        // Even if isScanning is false, it might be stuck in a weird state.
        try { instance.clear() } catch(e) {}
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
    if (order?.payment_method === 'cod') {
      if (barcode === order.delivery_barcode) {
        setScannedCodBarcode(barcode)
      } else {
        setScanError('Barcode tidak valid atau tidak sesuai dengan pesanan ini.')
      }
      return
    }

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

  const handleCodAction = async (action: 'complete' | 'cancel') => {
    if (!scannedCodBarcode) return
    setIsProcessingCod(true)
    try {
      if (action === 'complete') {
        const res: any = await api.orders.scanBarcode(scannedCodBarcode)
        setOrder(res.order)
        alert('Pesanan berhasil diterima!')
      } else {
        if (!confirm('Anda yakin ingin menolak pesanan ini dan mengembalikannya ke kurir/supplier?')) {
          setIsProcessingCod(false)
          return
        }
        const res: any = await api.orders.cancel(id)
        setOrder(res.order)
        alert('Pesanan berhasil dibatalkan dan dikembalikan.')
      }
      setScannedCodBarcode(null)
    } catch (err: any) {
      alert(err.message || 'Gagal memproses pesanan COD')
    } finally {
      setIsProcessingCod(false)
    }
  }

  // ── Release Funds (Pesanan Diterima) ─────────────────────────────────────
  const handleReleaseFunds = async () => {
    if (!confirm('Konfirmasi bahwa Anda telah menerima pesanan ini? Dana akan dicairkan ke Supplier.')) return
    setIsReleasingFunds(true)
    setReleaseFundsError(null)
    try {
      const res = await api.orders.releaseFunds(id)
      setOrder(res.order)
      alert('Pesanan dikonfirmasi diterima. Dana telah dicairkan ke Supplier.')
    } catch (err: any) {
      setReleaseFundsError(err.message || 'Gagal mengkonfirmasi pesanan.')
    } finally {
      setIsReleasingFunds(false)
    }
  }

  // ── Complaint/Refund submission ───────────────────────────────────────────
  const handleSubmitComplaint = async () => {
    setComplaintError(null)
    if (!complaintReason.trim()) { setComplaintError('Alasan komplain wajib diisi'); return }
    if (!bankCode) { setComplaintError('Pilih bank/e-wallet tujuan refund'); return }
    if (!accountNumber.trim()) { setComplaintError('Nomor rekening wajib diisi'); return }

    setIsSubmittingComplaint(true)
    try {
      const payload: ComplaintPayload = {
        reason: complaintReason.trim(),
        bank_code: bankCode,
        account_number: accountNumber.trim(),
        account_name: accountName.trim() || undefined,
      }
      const res = await api.orders.complaint(id, payload)
      setOrder(res.order)
      setIsComplaintModalOpen(false)
      alert('Komplain berhasil diajukan. Admin akan meninjau dalam 1-3 hari kerja.')
    } catch (err: any) {
      setComplaintError(err.message || 'Gagal mengajukan komplain.')
    } finally {
      setIsSubmittingComplaint(false)
    }
  }

  useEffect(() => {
    if (id) fetchOrderDetails()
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
        <Link href="/dashboard/pesanan" className="btn btn-primary">Kembali ke Daftar Pesanan</Link>
      </div>
    )
  }

  const isCancelled  = (order.status as string) === 'cancelled'
  const isKomplain   = (order.status as string) === 'komplain'
  const isRefunded   = (order.status as string) === 'refunded'
  const isPaid       = order.payment_status === 'paid'
  const isProcessing = order.status === 'processing' || order.status === 'shipped' || order.status === 'completed'
  const isShipped    = order.status === 'shipped' || order.status === 'completed'
  const isCompleted  = order.status === 'completed'
  const canReceive   = order.status === 'shipped' && order.payment_method !== 'cod' && isPaid
  const canComplain  = order.status === 'shipped' && !order.refund

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/pesanan" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Rincian Pesanan</h1>
      </div>

      {/* Status banners */}
      {isCancelled && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex gap-3 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Pesanan Dibatalkan</p>
            <p className="text-sm">Pesanan ini telah dibatalkan.</p>
          </div>
        </div>
      )}
      {isKomplain && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 p-4 rounded-xl flex gap-3 mb-6">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Sedang dalam Proses Sengketa</p>
            <p className="text-sm">Komplain Anda sedang ditinjau oleh Admin. Estimasi 1-3 hari kerja.</p>
          </div>
        </div>
      )}
      {isRefunded && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl flex gap-3 mb-6">
          <DollarSign className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Dana Telah Dikembalikan</p>
            <p className="text-sm">Refund telah disetujui dan dana sedang dalam proses transfer ke rekening Anda.</p>
          </div>
        </div>
      )}

      {/* Status Stepper */}
      {!isCancelled && !isKomplain && !isRefunded && (
        <div className="glass-panel rounded-3xl border-0 shadow-sm p-6 md:p-8 mb-6">
          <h2 className="font-extrabold text-xl text-slate-800 mb-8 border-b border-gray-100 pb-4">Status Pesanan</h2>
          <div className="relative pl-4 space-y-8">
            <div className="absolute left-[33px] top-4 bottom-4 w-0.5 border-l-2 border-dashed border-gray-200 -z-10"></div>

            {[
              { icon: ShoppingBag, done: true, active: !isPaid, label: 'Pesanan Dibuat', sub: 'Menunggu pembayaran' },
              { icon: CreditCard, done: isPaid, active: isPaid && !isProcessing, label: 'Pembayaran Diterima', sub: isPaid ? 'Pembayaran berhasil diverifikasi' : 'Menunggu verifikasi' },
              { icon: Package, done: isProcessing, active: isProcessing && !isShipped, label: 'Pesanan Dikemas', sub: isProcessing ? 'Supplier sedang menyiapkan pesanan' : 'Menunggu proses supplier' },
              { icon: Truck, done: isShipped, active: isShipped && !isCompleted, label: 'Dalam Perjalanan', sub: isShipped ? 'Pesanan sedang dikirim ke alamat Anda' : 'Menunggu pengiriman' },
              { icon: CheckCircle, done: isCompleted, active: isCompleted, label: 'Pesanan Selesai', sub: isCompleted ? 'Pesanan telah diterima dengan baik' : 'Menunggu konfirmasi penerimaan' },
            ].map(({ icon: Icon, done, active, label, sub }, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${done ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {active && <div className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-ping opacity-20"></div>}
                </div>
                <div className="pt-1">
                  <span className={`text-sm font-extrabold block ${done ? 'text-slate-900' : 'text-gray-400'}`}>{label}</span>
                  <span className={`text-xs font-semibold ${done ? (i === 4 ? 'text-emerald-600' : 'text-gray-500') : 'text-gray-400'}`}>{sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COD Action Buttons after scanning barcode */}
      {scannedCodBarcode && order.payment_method === 'cod' && (
        <div className="bg-white border-2 border-amber-400 rounded-2xl p-6 mb-6 shadow-xl animate-in slide-in-from-bottom-4">
          <h2 className="font-bold text-amber-900 text-xl mb-2 text-center">Barcode Sesuai!</h2>
          <p className="text-gray-600 mb-6 text-center text-sm">
            Silakan periksa barang Anda secara langsung. Apakah Anda menerima barang dan bersedia membayar?
          </p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => handleCodAction('complete')}
              disabled={isProcessingCod}
              className="w-full btn btn-primary py-4 text-lg shadow-lg flex justify-center rounded-xl font-bold"
            >
              Ya, Selesaikan Pesanan (Barang Diterima)
            </button>
            <button 
              onClick={() => handleCodAction('cancel')}
              disabled={isProcessingCod}
              className="w-full bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 py-4 text-lg shadow-lg flex justify-center rounded-xl font-bold transition-colors"
            >
              Tolak & Batalkan Pesanan
            </button>
          </div>
        </div>
      )}

      {/* Scan barcode section (for shipped orders) */}
      {order.status === 'shipped' && !scannedCodBarcode && (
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
                  <AlertCircle className="w-5 h-5 shrink-0" /><p>{scanError}</p>
                </div>
              )}
              <button onClick={handleCancelScan} className="btn w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700">
                <X className="w-5 h-5" />Batal / Tutup Kamera
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">Pindai barcode pada paket atau klik "Pesanan Diterima" untuk mengkonfirmasi.</p>
              {scanError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex gap-2 mb-4 text-sm text-left max-w-sm mx-auto">
                  <AlertCircle className="w-5 h-5 shrink-0" /><p>{scanError}</p>
                </div>
              )}
              {releaseFundsError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl flex gap-2 mb-4 text-sm text-left max-w-sm mx-auto">
                  <AlertCircle className="w-5 h-5 shrink-0" /><p>{releaseFundsError}</p>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
                <button onClick={handleScanDelivery} className="btn btn-primary flex items-center justify-center gap-2 flex-1">
                  <Scan className="w-5 h-5" />Scan Barcode
                </button>
                {canReceive && (
                  <button
                    onClick={handleReleaseFunds}
                    disabled={isReleasingFunds}
                    className="btn flex items-center justify-center gap-2 flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {isReleasingFunds ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                    Pesanan Diterima
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Map tracking section */}
      {order.status === 'shipped' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-[var(--green-nature)]"/> Lacak Pengiriman</h2>
          <div className="h-64 rounded-xl overflow-hidden border border-gray-200">
            <DeliveryMap 
              startLat={Number(order.store?.location_lat || 0)} 
              startLng={Number(order.store?.location_long || 0)}
              endLat={order.source === 'bidding' && order.bid?.request?.location_lat ? Number(order.bid.request.location_lat) : customerLocation?.lat}
              endLng={order.source === 'bidding' && order.bid?.request?.location_long ? Number(order.bid.request.location_long) : customerLocation?.lng}
            />
          </div>
          <p className="text-sm text-gray-500 mt-3 text-center">
            {order.source === 'bidding' && order.bid?.request?.location_lat 
              ? 'Menampilkan rute dari lokasi Supplier ke tujuan Anda.' 
              : customerLocation
                ? 'Menampilkan rute dari lokasi Toko ke alamat pengiriman Anda.'
                : 'Menampilkan lokasi estimasi kurir / titik awal toko.'}
          </p>
        </div>
      )}

      {/* Delivery address */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-gray-400"/> Alamat Pengiriman</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{order.delivery_address || 'Alamat tidak tersedia'}</p>
      </div>

      {/* Auction / Bidding details if applicable */}
      {order.source === 'bidding' && order.bid && order.bid.request && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Gavel className="w-5 h-5 text-amber-500"/> Informasi Lelang (Penawaran)</h2>
          <div className="bg-[#FAFAF8] rounded-xl p-4 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Komoditas Dilelang</p>
                <p className="font-bold text-gray-900 text-base">{order.bid.request.item_name}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Kebutuhan Volume</p>
                <p className="font-bold text-gray-900 text-base">{order.bid.request.volume}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Harga Satuan (Bid)</p>
                <p className="font-bold text-amber-600 text-base">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.bid.bid_price)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Catatan Penawaran</p>
                <p className="font-bold text-gray-900 whitespace-pre-wrap">{order.bid.notes || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product list */}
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

      {/* Payment details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Rincian Pembayaran</h2>
        <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">
          <div className="flex justify-between">
            <span>Metode Pembayaran</span>
            <span className="font-semibold text-gray-900">{formatPaymentMethod(order.payment_method, order.xendit_payment_channel)}</span>
          </div>
          <div className="flex justify-between">
            <span>Status Pembayaran</span>
            <span className={`font-semibold uppercase ${
                order.status === 'refunded' ? 'text-red-600' : 
                order.status === 'komplain' ? 'text-orange-600' : 
                order.payment_method === 'cod' ? (
                    order.status === 'completed' ? 'text-emerald-600' : 'text-blue-600'
                ) : (
                    order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'
                )
            }`}>
              {order.status === 'refunded' ? 'Dana Dikembalikan' : 
               order.status === 'komplain' ? 'Dana Ditahan' : 
               order.payment_method === 'cod' ? (
                 order.status === 'completed' ? 'Lunas (Completed)' : 'Pembayaran COD'
               ) : (
                 order.payment_status === 'paid' ? 'Lunas (Completed)' : 'Belum Lunas (Pending)'
               )}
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
            <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(getProductSubtotal(order))}</span>
          </div>
          <div className="flex justify-between">
            <span>Ongkos Kirim</span>
            <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.delivery_fee)}</span>
          </div>
          {(order.admin_fee || 0) > 0 && (
            <div className="flex justify-between">
              <span>Biaya Admin (Platform)</span>
              <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.admin_fee || 0)}</span>
            </div>
          )}
          {(order.service_fee || 0) > 0 && (
            <div className="flex justify-between">
              <span>Biaya Layanan</span>
              <span>Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.service_fee || 0)}</span>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center text-lg font-bold">
          <span>Total Tagihan</span>
          <span className="text-[var(--amber-sun)]">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</span>
        </div>
        {timeLeft && order.status === 'pending' && order.payment_method !== 'cod' && (
          <div className={`mt-4 pt-4 border-t border-gray-100 text-center font-bold text-sm ${isExpired ? 'text-red-600' : 'text-orange-600'}`}>
            {isExpired ? 'Waktu pembayaran telah kedaluwarsa' : `Selesaikan pembayaran dalam: ${timeLeft}`}
          </div>
        )}
      </div>

      {/* Refund details if exists */}
      {order.refund && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
          <h2 className="font-bold text-amber-900 mb-3 flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Detail Komplain</h2>
          <div className="space-y-2 text-sm">
            <p><span className="text-amber-700 font-semibold">Alasan:</span> {order.refund.reason}</p>
            <p><span className="text-amber-700 font-semibold">Rekening Tujuan:</span> {order.refund.bank_code} - {order.refund.account_number}</p>
            <p><span className="text-amber-700 font-semibold">Jumlah Refund:</span> Rp {new Intl.NumberFormat('id-ID').format(order.refund.amount)}</p>
            <p><span className="text-amber-700 font-semibold">Status:</span>
              <span className={`ml-1 font-bold ${order.refund.status === 'approved' ? 'text-emerald-600' : order.refund.status === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>
                {order.refund.status === 'pending' ? 'Menunggu Review Admin' : order.refund.status === 'approved' ? 'Disetujui' : 'Gagal'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Sticky action buttons */}
      {!isCancelled && (
        <div className="sticky bottom-4 left-0 right-0 max-w-3xl mx-auto z-10 flex flex-col gap-2">
          {/* Pay Now button for pending non-COD */}
          {order.status === 'pending' && order.payment_method !== 'cod' && (
            isExpired ? (
              <button disabled className="w-full btn bg-gray-300 text-gray-500 cursor-not-allowed py-4 text-lg shadow-lg flex items-center justify-center rounded-xl font-bold">
                Waktu Pembayaran Habis
              </button>
            ) : order.payment_url ? (
              <a href={order.payment_url} className="w-full btn btn-primary py-4 text-lg shadow-lg flex items-center justify-center rounded-xl font-bold text-center">
                Bayar Sekarang
              </a>
            ) : (
              <button disabled className="w-full btn bg-gray-300 text-gray-500 cursor-not-allowed py-4 text-lg shadow-lg flex items-center justify-center rounded-xl font-bold">
                URL Pembayaran Tidak Tersedia
              </button>
            )
          )}

          {/* COD / processing / shipped status info */}
          {(order.status === 'processing' || (order.status === 'shipped' && order.payment_method === 'cod')) && (
            <div className="w-full bg-[#E8F5E9] text-green-700 font-bold text-center py-4 rounded-xl shadow-lg border border-green-200">
              {order.status === 'shipped' ? 'Pesanan Dalam Perjalanan' : 'Pesanan Sedang Diproses'}
            </div>
          )}

          {/* Ajukan Pengembalian button */}
          {canComplain && !isKomplain && !isRefunded && (
            <button
              onClick={() => setIsComplaintModalOpen(true)}
              className="w-full btn py-3 text-base shadow-lg flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 rounded-xl font-bold"
            >
              <MessageSquare className="w-5 h-5" />Ajukan Pengembalian
            </button>
          )}
        </div>
      )}

      {/* ── Complaint / Refund Modal ─────────────────────────────────────────── */}
      {isComplaintModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setIsComplaintModalOpen(false) }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b shrink-0">
              <h3 className="text-lg font-bold text-gray-900">Ajukan Pengembalian Dana</h3>
              <button onClick={() => setIsComplaintModalOpen(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">
                <p className="font-semibold mb-1">⚠️ Perhatian</p>
                <p>Pastikan Anda memiliki alasan yang valid. Jika refund disetujui, Supplier akan dikenakan denda Rp5.000.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Alasan Pengembalian <span className="text-red-500">*</span></label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-red-400 min-h-[100px]"
                  placeholder="Ceritakan masalah dengan pesanan Anda..."
                  value={complaintReason}
                  onChange={(e) => setComplaintReason(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Bank / E-Wallet Tujuan Refund <span className="text-red-500">*</span></label>
                <select
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-red-400 bg-white"
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                >
                  <option value="">-- Pilih Bank/E-Wallet --</option>
                  {BANK_OPTIONS.map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nomor Rekening / HP <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-red-400"
                  placeholder="Contoh: 081234567890 atau 1234567890"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nama Pemilik Rekening</label>
                <input
                  type="text"
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-red-400"
                  placeholder="Nama sesuai rekening (opsional)"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>

              {complaintError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{complaintError}
                </div>
              )}
            </div>

            <div className="p-5 border-t shrink-0">
              <button
                onClick={handleSubmitComplaint}
                disabled={isSubmittingComplaint}
                className="w-full btn py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 flex items-center justify-center gap-2"
              >
                {isSubmittingComplaint ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                Kirim Pengajuan Pengembalian
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

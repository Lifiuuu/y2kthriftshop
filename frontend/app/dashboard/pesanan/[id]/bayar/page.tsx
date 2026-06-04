'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { Loader2, Copy, CheckCircle2, AlertCircle, Upload, FileImage, CreditCard, Building2 } from 'lucide-react'
import Link from 'next/link'

export default function PaymentPage() {
  const { id } = useParams()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  
  const [copied, setCopied] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<string>('')

  // Accordion state
  const [isAccordionOpen, setIsAccordionOpen] = useState(true)

  // Countdown timer logic
  useEffect(() => {
    if (!order?.created_at) return
    const createdAtStr = order.created_at

    const calculateTimeLeft = () => {
      // Setup 24 hours from created_at
      const created = new Date(createdAtStr).getTime()
      const deadline = created + 24 * 60 * 60 * 1000
      const now = new Date().getTime()
      const difference = deadline - now

      if (difference <= 0) {
        setTimeLeft('Waktu Habis')
        return
      }

      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft(
        `${hours.toString().padStart(2, '0')} : ${minutes.toString().padStart(2, '0')} : ${seconds.toString().padStart(2, '0')}`
      )
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [order?.created_at])

  useEffect(() => {
    loadOrder()
  }, [id])

  const loadOrder = async () => {
    try {
      const res = await api.orders.get(id as string)
      // We also need the store info. It should be eagerly loaded, but just in case:
      let fetchedOrder = res.order
      
      if (!fetchedOrder.store && fetchedOrder.store_id) {
        try {
          const storeRes = await api.stores.get(fetchedOrder.store_id)
          fetchedOrder.store = storeRes.store
        } catch (e) {
          console.warn('Failed to load store data', e)
        }
      }
      
      setOrder(fetchedOrder)

      // If already paid or not pending, redirect
      if (fetchedOrder.payment_status === 'paid' || fetchedOrder.status !== 'pending') {
        router.push(`/dashboard/pesanan/${id}`)
      }
    } catch (err: any) {
      setError('Gagal memuat pesanan.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (!file.type.startsWith('image/')) {
        setError('Hanya file gambar yang diperbolehkan.')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Ukuran file maksimal 5MB.')
        return
      }
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleConfirm = async () => {
    if (!selectedFile) {
      setError('Silakan pilih file bukti pembayaran terlebih dahulu.')
      return
    }

    setIsConfirming(true)
    setError(null)

    try {
      // 1. Upload receipt to Supabase Storage
      const fileExt = selectedFile.name.split('.').pop()
      const fileName = `${id}-${Date.now()}.${fileExt}`
      const filePath = `receipts/${fileName}`

      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('payment-receipts')
        .upload(filePath, selectedFile)

      if (uploadError) {
        throw new Error(`Gagal mengunggah gambar: ${uploadError.message}`)
      }

      // 2. Get public URL
      const { data: { publicUrl } } = supabase
        .storage
        .from('payment-receipts')
        .getPublicUrl(filePath)

      // 3. Update order via backend API
      await api.orders.uploadReceipt(id as string, publicUrl)

      // Redirect to pesanan list
      setIsConfirming(false)
      router.push('/dashboard/pesanan')
      
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mengonfirmasi pembayaran.')
      setIsConfirming(false)
    }
  }

  const handleCopy = (text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCancelOrder = async () => {
    const confirmCancel = window.confirm("Apakah Anda yakin ingin membatalkan pesanan ini?")
    if (!confirmCancel) return

    setIsCancelling(true)
    setError(null)
    
    try {
      await api.orders.cancel(id as string)

      alert('Pesanan berhasil dibatalkan.')
      router.refresh()
      router.push('/dashboard/pesanan')
    } catch (err: any) {
      console.error(err)
      alert('Gagal membatalkan: ' + (err.message || 'Terjadi kesalahan tidak diketahui.'))
      setIsCancelling(false)
    }
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (error && !order) return (
    <div className="card p-8 text-center text-red-600 flex flex-col items-center max-w-md mx-auto mt-8">
      <AlertCircle className="w-12 h-12 mb-4" />
      <h2 className="text-xl font-bold mb-2">Terjadi Kesalahan</h2>
      <p>{error}</p>
      <Link href="/dashboard/pesanan" className="btn btn-outline mt-6">Kembali ke Pesanan</Link>
    </div>
  )

  if (!order) return null

  const store = order.store

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-12">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Selesaikan Pembayaran</h1>
        <p className="text-gray-500 mt-2">Pesanan ID: <span className="font-mono">{order.id.split('-')[0]}</span></p>
      </div>

      <div className="glass-card overflow-hidden border-0 rounded-3xl shadow-lg">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-500 text-white p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>
          
          <p className="text-sm font-bold opacity-90 mb-2 uppercase tracking-widest text-emerald-100">Total Pembayaran</p>
          <p className="text-5xl font-black mb-6 drop-shadow-md tracking-tight">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</p>
          
          {/* Countdown Clock */}
          {timeLeft && timeLeft !== 'Waktu Habis' && (
            <div className="inline-flex flex-col items-center bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 shadow-inner mb-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-100 mb-1">Selesaikan Sebelum</span>
              <span className="text-2xl font-mono font-bold tracking-widest text-white">{timeLeft}</span>
            </div>
          )}
          {timeLeft === 'Waktu Habis' && (
            <div className="inline-flex items-center bg-red-500/20 backdrop-blur-md rounded-xl px-4 py-2 border border-red-500/30 text-red-100 font-bold mb-2">
              Waktu Pembayaran Habis
            </div>
          )}
          
          <div className="mt-4">
            <span className="inline-block bg-white text-emerald-700 font-extrabold px-6 py-2.5 rounded-xl shadow-lg transform -translate-y-2 uppercase tracking-wide text-sm">
               {order.payment_method === 'va' ? 'Virtual Account / Transfer' :
               order.payment_method === 'qris' ? 'QRIS' :
               String(order.payment_method).toLowerCase() === 'cod' ? 'Cash on Delivery (COD)' : 
               String(order.payment_method).toUpperCase()}
            </span>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-white">
          {/* Accordion Toggle */}
          <button 
            onClick={() => setIsAccordionOpen(!isAccordionOpen)}
            className="w-full flex items-center justify-between text-left font-extrabold text-slate-800 text-lg mb-4 pb-2 border-b border-gray-100 hover:text-emerald-600 transition-colors"
          >
            Instruksi Pembayaran
            <span className={`transform transition-transform ${isAccordionOpen ? 'rotate-180' : ''}`}>▼</span>
          </button>
          
          {isAccordionOpen && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-200">
              {order.payment_method === 'cod' ? (
                <div className="text-center space-y-4">
                  <div className="bg-blue-50/50 text-blue-800 p-5 rounded-2xl border border-blue-100 text-sm font-semibold shadow-inner">
                    Pembayaran akan dilakukan secara tunai kepada kurir saat pesanan tiba di alamat Anda. Siapkan uang pas untuk mempermudah transaksi.
                  </div>
                </div>
              ) : order.payment_method === 'va' ? (
                <div className="space-y-6">
                  <div className="text-center">
                    
                    {store?.bank_name && store?.account_number ? (
                      <div className="bg-gray-50/80 rounded-3xl p-6 border border-gray-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-100 rounded-bl-full -mr-10 -mt-10 opacity-50 pointer-events-none"></div>
                        <div className="flex items-center justify-center gap-3 mb-3 text-emerald-700">
                          <Building2 className="w-6 h-6" />
                          <span className="font-black text-xl">{store.bank_name.toUpperCase()}</span>
                        </div>
                        
                        <div className="flex items-center justify-center gap-4 my-5">
                          <span className="text-3xl font-mono font-black tracking-widest text-slate-800 bg-white px-4 py-2 rounded-xl shadow-inner border border-gray-100">
                            {store.account_number}
                          </span>
                          <button 
                            onClick={() => handleCopy(store.account_number!)} 
                            className="p-3 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm active:scale-95"
                            title="Salin Nomor Rekening"
                          >
                            {copied ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                          </button>
                        </div>
                        
                        {store.account_owner && (
                          <div className="text-sm text-gray-500 font-medium">
                            Atas Nama: <span className="font-extrabold text-slate-800 text-base block mt-1">{store.account_owner}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm font-bold shadow-sm">
                        Supplier belum mengonfigurasi informasi rekening bank. Silakan hubungi supplier.
                      </div>
                    )}
                  </div>
                  <div className="bg-emerald-50/50 p-4 rounded-xl text-emerald-800 text-sm font-medium border border-emerald-100 shadow-inner">
                    Lakukan transfer dari ATM, Mobile Banking, atau Internet Banking sejumlah tagihan ke nomor rekening di atas. Pastikan nominal sesuai hingga 3 digit terakhir.
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-5">
                  
                  {store?.qris_image ? (
                    <div className="bg-white p-4 border-2 border-gray-100 shadow-md rounded-3xl inline-block relative">
                      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-100/20 to-transparent pointer-events-none rounded-3xl"></div>
                      <img 
                        src={store.qris_image} 
                        alt="QRIS Supplier" 
                        className="w-64 h-64 object-contain rounded-2xl relative z-10"
                      />
                    </div>
                  ) : (
                    <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm font-bold shadow-sm">
                      Supplier belum mengunggah kode QRIS. Silakan hubungi supplier.
                    </div>
                  )}
                  
                  <div className="bg-emerald-50/50 p-4 rounded-xl text-emerald-800 text-sm font-medium border border-emerald-100 shadow-inner max-w-sm mx-auto">
                    Buka aplikasi e-wallet atau m-Banking Anda, pilih menu Scan QRIS, lalu scan kode QR di atas.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {String(order.payment_method).toLowerCase() === 'cod' ? (
        <div className="glass-panel p-6 md:p-8 text-center space-y-4 rounded-3xl border-0 shadow-sm">
          <p className="text-slate-600 mb-4 font-medium">Pesanan ini menggunakan metode Cash on Delivery (COD). Pembayaran dilakukan secara tunai saat barang diterima.</p>
          <button
            onClick={handleCancelOrder}
            disabled={isCancelling}
            className="btn w-full bg-white border-2 border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm py-4 text-base font-bold rounded-xl active:scale-95 transition-all"
          >
            {isCancelling ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2 inline" />
                Membatalkan...
              </>
            ) : (
              'Batalkan Pesanan'
            )}
          </button>
        </div>
      ) : order.payment_receipt_url ? (
        <div className="glass-panel p-8 text-center space-y-4 rounded-3xl border-0 shadow-sm bg-emerald-50">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-800">Bukti Pembayaran Terkirim</h2>
          <p className="text-slate-600 font-medium">Menunggu konfirmasi pembayaran dari penjual. Status pesanan Anda akan diperbarui segera setelah penjual memverifikasi pembayaran Anda.</p>
          <div className="mt-6 pt-4 border-t border-emerald-200">
            <img src={order.payment_receipt_url} alt="Bukti Pembayaran" className="max-h-48 mx-auto rounded-xl shadow-md border-4 border-white" />
          </div>
        </div>
      ) : (
        <div className="glass-panel p-6 md:p-8 rounded-3xl border-0 shadow-sm">
          <h2 className="text-xl font-extrabold mb-4 flex items-center gap-3 text-slate-800 border-b border-gray-100 pb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <Upload className="w-5 h-5 text-emerald-600" />
            </div>
            Upload Bukti Pembayaran
          </h2>
          
          <p className="text-sm font-medium text-slate-500 mb-6 bg-gray-50 p-4 rounded-xl">
            Setelah berhasil melakukan pembayaran, silakan unggah struk atau tangkapan layar (screenshot) bukti transfer di bawah ini.
          </p>

          <div className="space-y-6">
            <div 
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
                previewUrl ? 'border-emerald-500 bg-emerald-50/50 shadow-inner' : 'border-gray-300 hover:border-emerald-400 hover:bg-emerald-50/30'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
              
              {previewUrl ? (
                <div className="space-y-4">
                  <img src={previewUrl} alt="Preview Bukti Pembayaran" className="max-h-64 mx-auto rounded-xl shadow-md border-4 border-white" />
                  <p className="text-sm font-bold text-emerald-600 bg-white px-4 py-2 rounded-lg inline-block shadow-sm">Ganti Gambar</p>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-3 py-6">
                  <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mb-2">
                    <FileImage className="w-8 h-8 text-emerald-500" />
                  </div>
                  <p className="font-extrabold text-slate-700 text-lg">Pilih file gambar bukti transfer</p>
                  <p className="text-sm font-semibold text-gray-400">Mendukung format JPG, PNG (Maks 5MB)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 shadow-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-4 pt-4">
              <button
                onClick={handleConfirm}
                disabled={isConfirming || isCancelling}
                className="btn w-full bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-xl transition-all font-bold text-base py-4 flex items-center justify-center"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin mr-2 inline" />
                    Mengunggah...
                  </>
                ) : (
                  'Konfirmasi Pembayaran Sekarang'
                )}
              </button>
              
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling || isConfirming}
                className="btn w-full bg-white border-2 border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm py-4 text-base font-bold rounded-xl active:scale-95 transition-all flex items-center justify-center"
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin mr-2 inline" />
                    Membatalkan...
                  </>
                ) : (
                  'Batalkan Pesanan'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

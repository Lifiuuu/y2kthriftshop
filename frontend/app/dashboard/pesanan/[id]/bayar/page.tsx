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

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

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
    <div className="max-w-xl mx-auto space-y-8 pb-12 font-sans">
      <div className="text-center">
        <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Selesaikan Pembayaran</h1>
        <p className="text-[#1A3626]/60 mt-2 font-medium">Pesanan ID: <span className="font-mono font-bold text-[#1A3626]">#{order.id.split('-')[0].toUpperCase()}</span></p>
      </div>

      <div className="bg-white overflow-hidden border border-[#EAE5D9] rounded-[2rem] shadow-sm">
        <div className="bg-[#1A3626] text-[#F4EFE6] p-10 text-center relative overflow-hidden border-b border-[#2A4A38]">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
          
          <p className="text-[10px] font-bold opacity-70 mb-3 uppercase tracking-widest text-[#F4EFE6]">Total Pembayaran</p>
          <p className="text-5xl font-serif font-bold mb-8 tracking-tight text-amber-500">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</p>
          
          {/* Countdown Clock */}
          {timeLeft && timeLeft !== 'Waktu Habis' && (
            <div className="inline-flex flex-col items-center bg-[#F4EFE6]/10 backdrop-blur-md rounded-2xl p-4 border border-[#F4EFE6]/20 shadow-inner mb-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#F4EFE6]/70 mb-1.5">Selesaikan Sebelum</span>
              <span className="text-3xl font-mono font-bold tracking-widest text-white">{timeLeft}</span>
            </div>
          )}
          {timeLeft === 'Waktu Habis' && (
            <div className="inline-flex items-center bg-red-500/20 backdrop-blur-md rounded-xl px-5 py-3 border border-red-500/30 text-red-100 font-bold mb-4 text-sm">
              Waktu Pembayaran Habis
            </div>
          )}
          
          <div className="mt-4">
            <span className="inline-block bg-[#F4EFE6] text-[#1A3626] font-bold px-6 py-3 rounded-full shadow-lg transform -translate-y-2 uppercase tracking-widest text-[10px]">
               {order.payment_method === 'va' ? 'Virtual Account / Transfer' :
               order.payment_method === 'qris' ? 'QRIS' :
               String(order.payment_method).toLowerCase() === 'cod' ? 'Cash on Delivery (COD)' : 
               String(order.payment_method).toUpperCase()}
            </span>
          </div>
        </div>

        <div className="p-8 bg-white">
          {/* Accordion Toggle */}
          <button 
            onClick={() => setIsAccordionOpen(!isAccordionOpen)}
            className="w-full flex items-center justify-between text-left font-serif font-bold text-[#1A3626] text-xl mb-6 pb-4 border-b border-[#EAE5D9] hover:text-amber-600 transition-colors"
          >
            Instruksi Pembayaran
            <span className={`transform transition-transform ${isAccordionOpen ? 'rotate-180' : ''}`}>▼</span>
          </button>
          
          {isAccordionOpen && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-200">
              {order.payment_method === 'cod' ? (
                <div className="text-center space-y-4">
                  <div className="bg-[#FAFAF8] text-[#1A3626]/80 p-6 rounded-2xl border border-[#EAE5D9] text-sm font-medium shadow-inner leading-relaxed">
                    Pembayaran akan dilakukan secara tunai kepada kurir saat pesanan tiba di alamat Anda. Siapkan uang pas untuk mempermudah transaksi.
                  </div>
                </div>
              ) : order.payment_method === 'va' ? (
                <div className="space-y-6">
                  <div className="text-center">
                    
                    {store?.bank_name && store?.account_number ? (
                      <div className="bg-[#FAFAF8] rounded-3xl p-8 border border-[#EAE5D9] shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
                        <div className="flex items-center justify-center gap-3 mb-4 text-[#1A3626]">
                          <Building2 className="w-8 h-8 text-amber-600" />
                          <span className="font-black text-2xl tracking-tight">{store.bank_name.toUpperCase()}</span>
                        </div>
                        
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 my-6">
                          <span className="text-3xl font-mono font-bold tracking-widest text-[#1A3626] bg-white px-6 py-3 rounded-2xl shadow-sm border border-[#EAE5D9]">
                            {store.account_number}
                          </span>
                          <button 
                            onClick={() => handleCopy(store.account_number!)} 
                            className="p-4 bg-white text-[#1A3626]/50 border border-[#EAE5D9] hover:bg-[#F4EFE6] hover:text-amber-600 hover:border-amber-400 rounded-2xl transition-all shadow-sm active:scale-95"
                            title="Salin Nomor Rekening"
                          >
                            {copied ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> : <Copy className="w-6 h-6" />}
                          </button>
                        </div>
                        
                        {store.account_owner && (
                          <div className="text-[10px] text-[#1A3626]/50 font-bold uppercase tracking-widest mt-6">
                            Atas Nama: <span className="font-serif font-bold text-[#1A3626] text-xl block mt-2 normal-case tracking-normal">{store.account_owner}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-amber-50 text-amber-800 p-6 rounded-2xl border border-amber-200 text-sm font-bold shadow-sm">
                        Produsen belum mengonfigurasi informasi rekening bank. Silakan hubungi produsen.
                      </div>
                    )}
                  </div>
                  <div className="bg-[#FAFAF8] p-6 rounded-2xl text-[#1A3626] text-sm font-medium border border-[#EAE5D9] shadow-inner leading-relaxed">
                    Lakukan transfer dari ATM, Mobile Banking, atau Internet Banking sejumlah tagihan ke nomor rekening di atas. Pastikan nominal sesuai hingga 3 digit terakhir.
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-6">
                  
                  {store?.qris_image ? (
                    <div className="bg-white p-6 border border-[#EAE5D9] shadow-sm rounded-3xl inline-block relative">
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#FAFAF8] to-transparent pointer-events-none rounded-3xl"></div>
                      <img 
                        src={store.qris_image} 
                        alt="QRIS Supplier" 
                        className="w-64 h-64 object-contain rounded-2xl relative z-10"
                      />
                    </div>
                  ) : (
                    <div className="bg-amber-50 text-amber-800 p-6 rounded-2xl border border-amber-200 text-sm font-bold shadow-sm">
                      Produsen belum mengunggah kode QRIS. Silakan hubungi produsen.
                    </div>
                  )}
                  
                  <div className="bg-[#FAFAF8] p-6 rounded-2xl text-[#1A3626] text-sm font-medium border border-[#EAE5D9] shadow-inner max-w-sm mx-auto leading-relaxed">
                    Buka aplikasi e-wallet atau m-Banking Anda, pilih menu Scan QRIS, lalu scan kode QR di atas.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {String(order.payment_method).toLowerCase() === 'cod' ? (
        <div className="bg-white p-8 text-center space-y-6 rounded-[2rem] border border-[#EAE5D9] shadow-sm">
          <p className="text-[#1A3626]/70 mb-4 font-medium leading-relaxed">Pesanan ini menggunakan metode Cash on Delivery (COD). Pembayaran dilakukan secara tunai saat barang diterima.</p>
          <button
            onClick={handleCancelOrder}
            disabled={isCancelling}
            className="w-full bg-[#FAFAF8] border border-[#EAE5D9] text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm py-4 text-sm font-bold rounded-full active:scale-95 transition-all"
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
        <div className="bg-white p-10 text-center space-y-6 rounded-[2rem] border border-[#EAE5D9] shadow-sm">
          <div className="w-20 h-20 bg-[#FAFAF8] text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#EAE5D9]">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Bukti Pembayaran Terkirim</h2>
          <p className="text-[#1A3626]/60 font-medium text-sm max-w-md mx-auto leading-relaxed">Menunggu konfirmasi pembayaran dari penjual. Status pesanan Anda akan diperbarui segera setelah penjual memverifikasi pembayaran Anda.</p>
          <div className="mt-8 pt-8 border-t border-[#EAE5D9]">
            <img src={order.payment_receipt_url} alt="Bukti Pembayaran" className="max-h-64 mx-auto rounded-2xl shadow-sm border border-[#EAE5D9]" />
          </div>
        </div>
      ) : (
        <div className="bg-white p-8 md:p-10 rounded-[2rem] border border-[#EAE5D9] shadow-sm">
          <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-4 text-[#1A3626] border-b border-[#EAE5D9] pb-6">
            <div className="w-12 h-12 rounded-full bg-[#FAFAF8] flex items-center justify-center border border-[#EAE5D9]">
              <Upload className="w-5 h-5 text-amber-600" />
            </div>
            Upload Bukti Transfer
          </h2>
          
          <p className="text-sm font-medium text-[#1A3626]/70 mb-8 bg-[#FAFAF8] p-5 rounded-2xl border border-[#EAE5D9] leading-relaxed">
            Setelah berhasil melakukan pembayaran, silakan unggah struk atau tangkapan layar (screenshot) bukti transfer di bawah ini.
          </p>

          <div className="space-y-8">
            <div 
              className={`border-2 border-dashed rounded-[2rem] p-10 text-center cursor-pointer transition-all ${
                previewUrl ? 'border-amber-500 bg-[#FAFAF8] shadow-inner' : 'border-[#EAE5D9] hover:border-amber-400 hover:bg-[#F4EFE6]/50 bg-white'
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
                <div className="space-y-6">
                  <img src={previewUrl} alt="Preview Bukti Pembayaran" className="max-h-64 mx-auto rounded-2xl shadow-sm border border-[#EAE5D9]" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A3626] bg-[#EAE5D9] px-5 py-2.5 rounded-full inline-block hover:bg-amber-600 hover:text-[#F4EFE6] transition-colors">Ganti Gambar</p>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-4 py-8">
                  <div className="w-20 h-20 bg-white shadow-sm border border-[#EAE5D9] rounded-full flex items-center justify-center mb-2">
                    <FileImage className="w-8 h-8 text-amber-600" />
                  </div>
                  <p className="font-serif font-bold text-[#1A3626] text-xl">Pilih file gambar bukti transfer</p>
                  <p className="text-sm font-medium text-[#1A3626]/40">Mendukung format JPG, PNG (Maks 5MB)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-5 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-200 shadow-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-4 pt-4 border-t border-[#EAE5D9]">
              <button
                onClick={handleConfirm}
                disabled={isConfirming || isCancelling}
                className="w-full bg-[#1A3626] text-[#F4EFE6] rounded-full shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:bg-amber-600 transition-all font-bold text-sm py-4.5 flex items-center justify-center min-h-[56px]"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2 inline" />
                    Mengunggah...
                  </>
                ) : (
                  'Konfirmasi Pembayaran Sekarang'
                )}
              </button>
              
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling || isConfirming}
                className="w-full bg-white border border-[#EAE5D9] text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm py-4 text-sm font-bold rounded-full active:scale-95 transition-all flex items-center justify-center"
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
          </div>
        </div>
      )}
    </div>
  )
}

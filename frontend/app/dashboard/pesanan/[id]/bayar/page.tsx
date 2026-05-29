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

      // 3. Update order in Supabase
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_receipt_url: publicUrl,
          status: 'processing'
        })
        .eq('id', id)

      if (updateError) {
        throw new Error(`Gagal menyimpan bukti pembayaran: ${updateError.message}`)
      }

      // Show success and redirect
      alert('Bukti pembayaran berhasil diunggah! Pesanan Anda sekarang sedang diproses.')
      router.refresh()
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

      <div className="card overflow-hidden">
        <div className="bg-[var(--green-nature)] text-white p-6 text-center relative">
          <p className="text-sm font-medium opacity-90 mb-1">Total Pembayaran</p>
          <p className="text-4xl font-bold">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(order.total_price)}</p>
          
          <div className="mt-4 flex flex-col items-center justify-center space-y-2">
            <label className="text-xs font-semibold opacity-80 uppercase tracking-wide mb-2">Metode Pembayaran</label>
            <div className="mt-1">
              <span className="inline-block bg-white/20 text-white font-bold px-6 py-2 rounded-full border border-white/30 backdrop-blur-sm shadow-sm">
                 {order.payment_method === 'va' ? 'Virtual Account / Transfer' :
                 order.payment_method === 'qris' ? 'QRIS' :
                 String(order.payment_method).toLowerCase() === 'cod' ? 'Cash on Delivery (COD)' : 
                 String(order.payment_method).toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6">
          {order.payment_method === 'cod' ? (
            <div className="text-center space-y-4">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Cash on Delivery</p>
              <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-200 text-sm">
                Pembayaran akan dilakukan secara tunai kepada kurir saat pesanan tiba di alamat Anda.
              </div>
            </div>
          ) : order.payment_method === 'va' ? (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Transfer ke Rekening Supplier</p>
                
                {store?.bank_name && store?.account_number ? (
                  <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
                    <div className="flex items-center justify-center gap-2 mb-2 text-[var(--green-nature)]">
                      <Building2 className="w-5 h-5" />
                      <span className="font-bold text-lg">{store.bank_name.toUpperCase()}</span>
                    </div>
                    
                    <div className="flex items-center justify-center gap-3 my-4">
                      <span className="text-2xl font-mono font-bold tracking-wider text-gray-900">
                        {store.account_number}
                      </span>
                      <button 
                        onClick={() => handleCopy(store.account_number!)} 
                        className="p-2 text-[var(--green-nature)] hover:bg-[var(--green-mist)] rounded-lg transition-colors"
                        title="Salin Nomor Rekening"
                      >
                        {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                    
                    {store.account_owner && (
                      <div className="text-sm text-gray-600">
                        a/n <span className="font-semibold text-gray-900">{store.account_owner}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm">
                    Supplier belum mengonfigurasi informasi rekening bank. Silakan hubungi supplier.
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-500 text-center px-4">
                Lakukan transfer dari ATM, Mobile Banking, atau Internet Banking sejumlah tagihan ke nomor rekening di atas.
              </p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Scan QRIS Supplier</p>
              
              {store?.qris_image ? (
                <div className="bg-white p-4 border-2 border-gray-100 shadow-sm rounded-2xl inline-block">
                  <img 
                    src={store.qris_image} 
                    alt="QRIS Supplier" 
                    className="w-64 h-64 object-contain rounded-xl"
                  />
                </div>
              ) : (
                <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm">
                  Supplier belum mengunggah kode QRIS. Silakan hubungi supplier.
                </div>
              )}
              
              <p className="text-sm text-gray-500">
                Buka aplikasi GoPay, OVO, Dana, ShopeePay, atau m-Banking Anda, pilih menu Scan, lalu scan QR code ini.
              </p>
            </div>
          )}
        </div>
      </div>

      {String(order.payment_method).toLowerCase() === 'cod' ? (
        <div className="card p-6 text-center space-y-4">
          <p className="text-gray-600 mb-4">Pesanan ini menggunakan metode Cash on Delivery (COD). Pembayaran dilakukan secara tunai saat barang diterima.</p>
          <button
            onClick={handleCancelOrder}
            disabled={isCancelling}
            className="btn btn-outline border-red-500 text-red-600 hover:bg-red-50 btn-full py-3.5 text-base"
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
      ) : (
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-[var(--green-nature)]" />
            Upload Bukti Pembayaran
          </h2>
          
          <p className="text-sm text-gray-600 mb-4">
            Setelah berhasil melakukan pembayaran, silakan unggah struk atau tangkapan layar (screenshot) bukti transfer di bawah ini.
          </p>

          <div className="space-y-4">
            <div 
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${
                previewUrl ? 'border-[var(--green-nature)] bg-[var(--green-mist)]/30' : 'border-gray-300 hover:border-[var(--green-nature)] hover:bg-gray-50'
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
                  <img src={previewUrl} alt="Preview Bukti Pembayaran" className="max-h-64 mx-auto rounded-lg shadow-sm" />
                  <p className="text-sm font-semibold text-[var(--green-nature)]">Ganti Gambar</p>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-2 py-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                    <FileImage className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="font-semibold text-gray-700">Klik untuk memilih file gambar</p>
                  <p className="text-xs text-gray-500">Mendukung format JPG, PNG (Maks 5MB)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={handleConfirm}
                disabled={isConfirming || isCancelling}
                className="btn btn-primary btn-full py-3.5 text-base shadow-lg shadow-green-500/20"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2 inline" />
                    Mengunggah...
                  </>
                ) : (
                  'Konfirmasi Pembayaran'
                )}
              </button>
              
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling || isConfirming}
                className="btn btn-outline border-red-500 text-red-600 hover:bg-red-50 btn-full py-3.5 text-base"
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

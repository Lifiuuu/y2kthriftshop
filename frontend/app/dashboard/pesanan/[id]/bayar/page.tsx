'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import { Loader2, Copy, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function PaymentPage() {
  const { id } = useParams()
  const router = useRouter()
  
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    loadOrder()
  }, [id])

  const loadOrder = async () => {
    try {
      const res = await api.orders.get(id as string)
      setOrder(res.order)
      
      // If already paid or COD, redirect
      if (res.order.payment_method === 'cod' || res.order.payment_status === 'paid' || res.order.status !== 'pending') {
        router.push(`/dashboard/pesanan/${id}`)
      }
    } catch (err: any) {
      setError('Gagal memuat pesanan.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirm = async () => {
    setIsConfirming(true)
    setError(null)
    try {
      await api.orders.confirmPayment(id as string)
      router.push(`/dashboard/pesanan/${id}`)
    } catch (err: any) {
      setError(err.message || 'Gagal konfirmasi pembayaran.')
      setIsConfirming(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText('8801234567890123')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (error || !order) return (
    <div className="card p-8 text-center text-red-600 flex flex-col items-center">
      <AlertCircle className="w-12 h-12 mb-4" />
      <h2 className="text-xl font-bold">Terjadi Kesalahan</h2>
      <p>{error}</p>
      <Link href="/dashboard/pesanan" className="btn btn-outline mt-6">Kembali ke Pesanan</Link>
    </div>
  )

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Selesaikan Pembayaran</h1>

      <div className="card overflow-hidden mb-6">
        <div className="bg-[var(--green-nature)] text-white p-6 text-center">
          <p className="text-sm opacity-90 mb-1">Total Pembayaran</p>
          <p className="text-3xl font-bold">Rp{order.total_price.toLocaleString('id-ID')}</p>
        </div>

        <div className="p-6">
          {order.payment_method === 'va' ? (
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-500 mb-2">Transfer ke Virtual Account Bank Mandiri</p>
              <div className="flex items-center justify-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200 mb-6">
                <span className="text-xl font-mono font-bold tracking-wider">8801 2345 6789 0123</span>
                <button onClick={handleCopy} className="p-2 text-[var(--green-nature)] hover:bg-[var(--green-mist)] rounded-md transition-colors">
                  {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-sm text-gray-500">
                Lakukan transfer dari ATM, Mobile Banking, atau Internet Banking ke nomor di atas.
              </p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-500 mb-4">Scan QRIS menggunakan aplikasi e-Wallet atau m-Banking</p>
              <div className="bg-gray-100 w-48 h-48 mx-auto flex items-center justify-center rounded-xl mb-6">
                <span className="text-gray-400 font-bold">QR CODE DUMMY</span>
              </div>
              <p className="text-sm text-gray-500">
                Buka aplikasi GoPay, OVO, Dana, atau m-Banking Anda, pilih menu Scan, lalu scan QR code ini.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 border-amber-200 bg-amber-50">
        <p className="text-amber-800 text-sm font-semibold mb-4 text-center">
          Mode Simulasi: Klik tombol di bawah ini untuk mensimulasikan bahwa pembayaran telah berhasil diverifikasi oleh sistem.
        </p>
        <button 
          onClick={handleConfirm}
          disabled={isConfirming}
          className="btn btn-amber btn-full"
        >
          {isConfirming ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Saya Sudah Bayar (Simulasi)'}
        </button>
      </div>

    </div>
  )
}

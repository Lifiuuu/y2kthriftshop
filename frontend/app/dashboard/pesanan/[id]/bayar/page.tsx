'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Order } from '@/lib/api'
import { Loader2, AlertCircle, ExternalLink, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function PaymentPage() {
  const { id } = useParams()
  const router = useRouter()

  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<string>('')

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
      setOrder(res.order)

      // If already paid or not pending, redirect
      if (res.order.payment_status === 'paid' || res.order.status !== 'pending') {
        router.push(`/dashboard/pesanan/${id}`)
      }
    } catch (err: any) {
      setError('Gagal memuat pesanan.')
    } finally {
      setIsLoading(false)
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
          {timeLeft && timeLeft !== 'Waktu Habis' && order.payment_method !== 'cod' && (
            <div className="inline-flex flex-col items-center bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 shadow-inner mb-2">
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-100 mb-1">Selesaikan Sebelum</span>
              <span className="text-2xl font-mono font-bold tracking-widest text-white">{timeLeft}</span>
            </div>
          )}
          {timeLeft === 'Waktu Habis' && order.payment_method !== 'cod' && (
            <div className="inline-flex items-center bg-red-500/20 backdrop-blur-md rounded-xl px-4 py-2 border border-red-500/30 text-red-100 font-bold mb-2">
              Waktu Pembayaran Habis
            </div>
          )}

          <div className="mt-4">
            <span className="inline-block bg-white text-emerald-700 font-extrabold px-6 py-2.5 rounded-xl shadow-lg transform -translate-y-2 uppercase tracking-wide text-sm">
               {String(order.payment_method).toLowerCase() === 'cod' ? 'Cash on Delivery (COD)' : 'Pembayaran Online (Xendit)'}
            </span>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-white text-center">
          {String(order.payment_method).toLowerCase() === 'cod' ? (
            <div className="space-y-4">
              <div className="bg-blue-50/50 text-blue-800 p-5 rounded-2xl border border-blue-100 text-sm font-semibold shadow-inner">
                Pembayaran akan dilakukan secara tunai kepada kurir saat pesanan tiba di alamat Anda. Siapkan uang pas untuk mempermudah transaksi.
              </div>
              <Link href={`/dashboard/pesanan/${order.id}`} className="btn w-full bg-emerald-600 text-white rounded-xl shadow-lg flex items-center justify-center py-4 text-base font-bold hover:bg-emerald-700">
                <ArrowLeft className="w-5 h-5 mr-2" /> Kembali ke Rincian Pesanan
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-slate-600 font-medium leading-relaxed">
                Pembayaran online AgriDirect kini diproses secara otomatis dan aman melalui Xendit. Anda tidak perlu lagi mengunggah bukti transfer manual.
              </p>
              
              {order.payment_url ? (
                <a href={order.payment_url} className="btn w-full bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-xl transition-all flex items-center justify-center py-4 text-base font-bold">
                  Lanjutkan ke Xendit <ExternalLink className="w-5 h-5 ml-2" />
                </a>
              ) : (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm font-bold shadow-sm flex items-center justify-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" /> Tautan pembayaran tidak tersedia.
                </div>
              )}
              
              <Link href={`/dashboard/pesanan/${order.id}`} className="btn w-full bg-white border-2 border-gray-200 text-slate-600 hover:bg-gray-50 py-4 rounded-xl font-bold flex items-center justify-center">
                Kembali
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

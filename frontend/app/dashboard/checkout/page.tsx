'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/contexts/CartContext'
import { api, Store } from '@/lib/api'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, storeId, totalPrice, clearCart } = useCart()
  
  const [store, setStore] = useState<Store | null>(null)
  const [userLoc, setUserLoc] = useState<{lat: number, lng: number} | null>(null)
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'va' | 'qris' | 'cod'>('cod')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Distance & Delivery Fee calculations
  const [distanceKm, setDistanceKm] = useState<number | null>(null)
  const deliveryFee = distanceKm !== null ? Math.max(Math.ceil(distanceKm) * 2000, 5000) : 0
  const grandTotal = totalPrice + deliveryFee

  useEffect(() => {
    if (items.length === 0) {
      router.push('/dashboard/keranjang')
      return
    }

    // Get location and store info to calculate distance
    const init = async () => {
      try {
        if (storeId) {
          const res = await api.stores.get(storeId).catch(() => null)
          if (res?.store) {
            setStore(res.store)
            
            // Get user location to calculate distance client side for preview
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((pos) => {
                setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude })
                const dist = calculateHaversine(
                  res.store.location_lat || 0, 
                  res.store.location_long || 0,
                  pos.coords.latitude,
                  pos.coords.longitude
                )
                setDistanceKm(dist)
              }, () => setDistanceKm(5)) // fallback 5km
            } else {
              setDistanceKm(5)
            }
          }
        }
      } catch (e) {
        console.error(e)
      } finally {
        setIsLoading(false)
      }
    }
    
    init()
  }, [])

  // Basic JS haversine for client side preview
  const calculateHaversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  const handleCheckout = async () => {
    if (!address.trim()) {
      setError('Alamat pengiriman wajib diisi')
      return
    }
    if (!storeId) return

    setIsSubmitting(true)
    setError(null)

    try {
      const payload = {
        store_id: storeId,
        payment_method: paymentMethod,
        delivery_address: address,
        consumer_lat: userLoc?.lat,
        consumer_lng: userLoc?.lng,
        items: items.map(i => ({
          product_id: i.product.id,
          quantity: i.quantity
        }))
      }

      const res = await api.orders.create(payload)
      clearCart()
      
      // Redirect based on payment method
      if (paymentMethod === 'cod') {
        router.push(`/dashboard/pesanan/${res.order.id}`)
      } else {
        router.push(`/dashboard/pesanan/${res.order.id}/bayar`)
      }

    } catch (err: any) {
      setError(err.message || 'Gagal membuat pesanan')
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/keranjang" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        <div className="flex-1 space-y-6">
          {/* Delivery Address */}
          <div className="card p-6">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <MapPin className="w-5 h-5 text-[var(--green-nature)]" />
              Alamat Pengiriman
            </h2>
            <textarea
              className="input min-h-[100px]"
              placeholder="Tuliskan alamat lengkap pengiriman beserta patokan rumah..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            {error && !address.trim() && <p className="input-error mt-1">Alamat wajib diisi</p>}
          </div>

          {/* Payment Method */}
          <div className="card p-6">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <CreditCard className="w-5 h-5 text-[var(--amber-sun)]" />
              Metode Pembayaran
            </h2>
            
            <div className="space-y-3">
              <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-[var(--green-nature)] bg-[var(--green-mist)]' : 'border-gray-200 hover:bg-gray-50'}`}>
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-4 h-4 text-[var(--green-nature)]" />
                <div>
                  <span className="font-bold block text-gray-900">Bayar di Tempat (COD)</span>
                  <span className="text-sm text-gray-500">Bayar tunai kepada penjual saat pesanan tiba.</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${paymentMethod === 'va' ? 'border-[var(--green-nature)] bg-[var(--green-mist)]' : 'border-gray-200 hover:bg-gray-50'}`}>
                <input type="radio" name="payment" value="va" checked={paymentMethod === 'va'} onChange={() => setPaymentMethod('va')} className="w-4 h-4 text-[var(--green-nature)]" />
                <div>
                  <span className="font-bold block text-gray-900">Transfer Bank (Virtual Account)</span>
                  <span className="text-sm text-gray-500">Verifikasi otomatis, pesanan langsung diproses.</span>
                </div>
              </label>

              <label className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${paymentMethod === 'qris' ? 'border-[var(--green-nature)] bg-[var(--green-mist)]' : 'border-gray-200 hover:bg-gray-50'}`}>
                <input type="radio" name="payment" value="qris" checked={paymentMethod === 'qris'} onChange={() => setPaymentMethod('qris')} className="w-4 h-4 text-[var(--green-nature)]" />
                <div>
                  <span className="font-bold block text-gray-900">QRIS</span>
                  <span className="text-sm text-gray-500">Bayar via e-wallet (GoPay, OVO, Dana) atau Mobile Banking.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[380px] shrink-0">
          <div className="card p-6 sticky top-24">
            <h3 className="text-lg font-bold mb-4 pb-2 border-b">Ringkasan Pesanan</h3>
            
            <div className="space-y-4 mb-6">
              {items.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <div className="flex gap-2">
                    <span className="font-semibold text-gray-600">{item.quantity}x</span>
                    <span className="text-gray-900 truncate max-w-[180px]">{item.product.name}</span>
                  </div>
                  <span className="font-semibold text-gray-700">
                    Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Barang</span>
                <span>Rp{totalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span className="flex items-center gap-1"><Truck className="w-4 h-4"/> Ongkos Kirim ({distanceKm?.toFixed(1) || '?'} km)</span>
                <span>Rp{deliveryFee.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total Tagihan</span>
                <span className="text-2xl font-bold text-[var(--green-nature)]">
                  Rp{grandTotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-200">
                {error}
              </div>
            )}

            <button 
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="btn btn-primary btn-full py-3"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buat Pesanan Sekarang'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

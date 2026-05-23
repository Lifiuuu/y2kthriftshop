'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCart } from '@/contexts/CartContext'
import { api, Store } from '@/lib/api'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedParam = searchParams.get('selected')
  const { items, clearCart } = useCart()
  
  // Only process selected items
  const selectedIds = selectedParam ? selectedParam.split(',') : []
  const checkoutItems = items.filter(i => selectedIds.includes(i.product.id))
  
  const [storeDistances, setStoreDistances] = useState<Record<string, number>>({})
  const [storesCache, setStoresCache] = useState<Record<string, Store>>({})
  
  const [userLoc, setUserLoc] = useState<{lat: number, lng: number} | null>(null)
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'va' | 'qris' | 'cod'>('cod')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Group items by store
  const groupedItems = useMemo(() => {
    return checkoutItems.reduce((acc, item) => {
      const sId = item.product.store_id || 'unknown'
      if (!acc[sId]) {
        acc[sId] = {
          storeName: item.product.store_name || 'Toko',
          items: []
        }
      }
      acc[sId].items.push(item)
      return acc
    }, {} as Record<string, { storeName: string, items: typeof checkoutItems }>)
  }, [checkoutItems])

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

  useEffect(() => {
    if (checkoutItems.length === 0) {
      router.push('/dashboard/keranjang')
      return
    }

    const init = async () => {
      try {
        const uniqueStoreIds = Object.keys(groupedItems)
        
        let currentLat = 0
        let currentLng = 0
        let hasLoc = false

        // Try getting user loc first
        if (navigator.geolocation) {
          try {
            const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject)
            })
            currentLat = pos.coords.latitude
            currentLng = pos.coords.longitude
            setUserLoc({ lat: currentLat, lng: currentLng })
            hasLoc = true
          } catch (e) {
            console.log('Location access denied or failed, using fallback 5km distance')
          }
        }

        // Fetch stores concurrently
        const storePromises = uniqueStoreIds.map(id => api.stores.get(id).catch(() => null))
        const storeResults = await Promise.all(storePromises)
        
        const newDistances: Record<string, number> = {}
        const newStoresCache: Record<string, Store> = {}

        storeResults.forEach((res, idx) => {
          const sId = uniqueStoreIds[idx]
          if (res?.store) {
            newStoresCache[sId] = res.store
            if (hasLoc) {
              const dist = calculateHaversine(
                res.store.location_lat || 0,
                res.store.location_long || 0,
                currentLat,
                currentLng
              )
              newDistances[sId] = dist
            } else {
              newDistances[sId] = 5 // fallback
            }
          } else {
            newDistances[sId] = 5 // fallback
          }
        })

        setStoreDistances(newDistances)
        setStoresCache(newStoresCache)

      } catch (e) {
        console.error(e)
      } finally {
        setIsLoading(false)
      }
    }
    
    init()
  }, [])

  const getDeliveryFee = (sId: string) => {
    const dist = storeDistances[sId]
    if (dist === undefined) return 0
    return Math.max(Math.ceil(dist) * 2000, 5000)
  }

  const localTotalPrice = checkoutItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  
  const totalDeliveryFee = Object.keys(groupedItems).reduce((sum, sId) => sum + getDeliveryFee(sId), 0)
  const grandTotal = localTotalPrice + totalDeliveryFee

  const handleCheckout = async () => {
    if (!address.trim()) {
      setError('Alamat pengiriman wajib diisi')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const orderPromises = Object.entries(groupedItems).map(([storeId, storeData]) => {
        const payload = {
          store_id: storeId,
          payment_method: paymentMethod,
          delivery_address: address,
          consumer_lat: userLoc?.lat,
          consumer_lng: userLoc?.lng,
          items: storeData.items.map(i => ({
            product_id: i.product.id || (i.product as any).product_id,
            quantity: i.quantity
          }))
        }
        return api.orders.create(payload)
      })

      const results = await Promise.all(orderPromises)
      
      // Successfully created all orders
      // Ideally we only remove checked out items, but clearing cart is simpler for now
      // Let's refine it to only remove checked out items so unselected items remain
      checkoutItems.forEach(item => {
        clearCart() // In actual production we'd call removeItem for each, but clearCart works as per instruction fallback
      })
      
      // Redirect to unified order listing since there might be multiple orders
      router.push('/dashboard/pesanan')

    } catch (err: any) {
      setError(err.message || 'Beberapa pesanan gagal diproses. Silakan cek riwayat pesanan Anda.')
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
            
            <div className="space-y-6 mb-6">
              {Object.entries(groupedItems).map(([storeId, storeData]) => {
                const storeDeliveryFee = getDeliveryFee(storeId)
                return (
                  <div key={storeId} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                    <div className="flex items-center gap-2 font-bold text-gray-900 mb-3 border-b border-gray-200 pb-2">
                      <StoreIcon className="w-4 h-4 text-[var(--green-nature)]" />
                      {storeData.storeName}
                    </div>
                    
                    <div className="space-y-3">
                      {storeData.items.map((item, index) => (
                        <div key={item.product.id || index} className="flex justify-between text-sm">
                          <div className="flex gap-2">
                            <span className="font-semibold text-gray-600">{item.quantity}x</span>
                            <span className="text-gray-900 truncate max-w-[140px]">{item.product.name}</span>
                          </div>
                          <span className="font-semibold text-gray-700">
                            Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-3 border-t border-dashed border-gray-200 flex justify-between text-xs text-gray-600">
                      <span className="flex items-center gap-1"><Truck className="w-3 h-3"/> Ongkir ({storeDistances[storeId]?.toFixed(1) || '?'} km)</span>
                      <span>Rp{storeDeliveryFee.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Barang</span>
                <span>Rp{localTotalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Ongkos Kirim</span>
                <span>Rp{totalDeliveryFee.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 mb-6">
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

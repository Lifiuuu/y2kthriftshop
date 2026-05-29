'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCart } from '@/contexts/CartContext'
import { api, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'

function calculateHaversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function useCheckout() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedParam = searchParams.get('selected')
  const { items, removePurchasedItems } = useCart()

  const selectedIds = selectedParam ? selectedParam.split(',') : []
  const checkoutItems = items.filter(i => {
    const pId = (i.product as any).product_id || i.product.id
    return selectedIds.includes(pId)
  })

  const [storeDistances, setStoreDistances] = useState<Record<string, number>>({})
  const [storesCache, setStoresCache] = useState<Record<string, Store>>({})
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null)
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'va' | 'qris' | 'cod'>('cod')
  const [deliveryTimeSlots, setDeliveryTimeSlots] = useState<string[]>([])
  const [selectedDeliveryTime, setSelectedDeliveryTime] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const groupedItems = useMemo(() => {
    return checkoutItems.reduce((acc, item) => {
      const sId = item.product.store_id || 'unknown'
      if (!acc[sId]) acc[sId] = { storeName: item.product.store_name || 'Toko', items: [] }
      acc[sId].items.push(item)
      return acc
    }, {} as Record<string, { storeName: string; items: typeof checkoutItems }>)
  }, [checkoutItems])

  useEffect(() => {
    if (checkoutItems.length === 0) {
      router.push('/dashboard/keranjang')
      return
    }

    const init = async () => {
      try {
        const uniqueStoreIds = Object.keys(groupedItems)
        let currentLat = 0, currentLng = 0, hasLoc = false

        if (navigator.geolocation) {
          try {
            const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
              navigator.geolocation.getCurrentPosition(resolve, reject)
            )
            currentLat = pos.coords.latitude
            currentLng = pos.coords.longitude
            setUserLoc({ lat: currentLat, lng: currentLng })
            hasLoc = true
          } catch { /* use fallback */ }
        }

        // Ambil data delivery_time_slots dari tabel stores (Direct Query)
        const firstItem = checkoutItems[0];
        const storeId = firstItem?.product?.store_id || uniqueStoreIds[0];
        
        console.log('Target Store ID:', storeId);
        
        if (!storeId || storeId === 'unknown') {
          console.warn('Peringatan: Store ID tidak ditemukan di keranjang!');
        } else {
          const { data, error: dbError } = await supabase
            .from('stores')
            .select('delivery_time_slots')
            .eq('id', storeId)
            .single();
            
          console.log('Hasil Fetch Jam:', data);
          
          if (dbError) {
            console.error('Error DB Jam Pengiriman:', JSON.stringify(dbError));
          } else if (data) {
            let slots = data.delivery_time_slots;
            
            if (typeof slots === 'string') {
              try {
                if (slots.trim().startsWith('[')) {
                  slots = JSON.parse(slots);
                } else {
                  slots = slots.split(',').map((x: string) => x.trim());
                }
              } catch (e) {
                console.error("Gagal parsing JSON delivery_time_slots:", e);
                slots = [];
              }
            }
            
            if (Array.isArray(slots)) {
              setDeliveryTimeSlots(slots);
            } else {
              setDeliveryTimeSlots([]);
            }
          }
        }

        const storeResults = await Promise.all(uniqueStoreIds.map(id => api.stores.get(id).catch(() => null)))
        const newDistances: Record<string, number> = {}
        const newStoresCache: Record<string, Store> = {}

        storeResults.forEach((res, idx) => {
          const sId = uniqueStoreIds[idx]
          if (res?.store) {
            newStoresCache[sId] = res.store
            newDistances[sId] = hasLoc
              ? calculateHaversine(res.store.location_lat || 0, res.store.location_long || 0, currentLat, currentLng)
              : 5
          } else {
            newDistances[sId] = 5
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

  const localTotalPrice = checkoutItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const totalDeliveryFee = Object.keys(groupedItems).reduce((sum, sId) => sum + getDeliveryFee(sId), 0)
  const grandTotal = localTotalPrice + totalDeliveryFee

  const handleCheckout = async () => {
    if (!address.trim()) { setError('Alamat pengiriman wajib diisi'); return }
    
    if (paymentMethod === 'cod' && deliveryTimeSlots.length > 0 && !selectedDeliveryTime) {
      setError('Silakan pilih waktu pengiriman')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const orderPromises = Object.entries(groupedItems).map(([storeId, storeData]) =>
        api.orders.create({
          store_id: storeId,
          payment_method: paymentMethod,
          delivery_address: address,
          delivery_time: paymentMethod === 'cod' ? selectedDeliveryTime : null,
          consumer_lat: userLoc?.lat,
          consumer_lng: userLoc?.lng,
          items: storeData.items.map(i => ({
            product_id: i.product.id || (i.product as any).product_id,
            quantity: i.quantity,
          })),
        })
      )
      const results = await Promise.all(orderPromises)
      
      const purchasedItemIds = checkoutItems.map(i => i.product.id || (i.product as any).product_id)
      removePurchasedItems(purchasedItemIds)
      
      router.refresh()
      
      if (results.length === 1 && results[0].order?.id) {
        const orderId = results[0].order.id
        if (paymentMethod === 'cod') {
          router.push(`/dashboard/pesanan/${orderId}`)
        } else {
          router.push(`/dashboard/pesanan/${orderId}/bayar`)
        }
      } else {
        router.push('/dashboard/pesanan')
      }
    } catch (err: any) {
      setError(err.message || 'Beberapa pesanan gagal diproses. Silakan cek riwayat pesanan Anda.')
      setIsSubmitting(false)
    }
  }

  const updateDeliveryLocation = (lat: number, lng: number, fullAddress: string) => {
    setUserLoc({ lat, lng })
    setAddress(fullAddress)
    const newDistances: Record<string, number> = {}
    Object.entries(storesCache).forEach(([sId, store]) => {
      newDistances[sId] = calculateHaversine(store.location_lat || 0, store.location_long || 0, lat, lng)
    })
    setStoreDistances(newDistances)
  }

  console.log("Metode saat ini di useCheckout:", paymentMethod)
  console.log("Isi Jam Pengiriman di useCheckout:", deliveryTimeSlots)

  return {
    checkoutItems,
    groupedItems,
    storeDistances,
    address, setAddress,
    paymentMethod, setPaymentMethod,
    deliveryTimeSlots,
    selectedDeliveryTime, setSelectedDeliveryTime,
    isLoading,
    isSubmitting,
    error,
    getDeliveryFee,
    localTotalPrice,
    totalDeliveryFee,
    grandTotal,
    handleCheckout,
    updateDeliveryLocation,
  }
}

'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCart } from '@/contexts/CartContext'
import { api, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface UserAddress {
  id: string
  user_id: string
  label: string
  full_address: string
  latitude: number
  longitude: number
  is_default: boolean
}

// ── Utilities ─────────────────────────────────────────────────────────────────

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

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'id' } }
    )
    const data = await res.json()
    return data.display_name || ''
  } catch {
    return ''
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useCheckout() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedParam = searchParams.get('selected')
  const { items, removePurchasedItems } = useCart()
  const { session } = useAuth()

  const selectedIds = selectedParam ? selectedParam.split(',') : []
  const checkoutItems = items.filter(i => {
    const pId = (i.product as any).product_id || i.product.id
    return selectedIds.includes(pId)
  })

  // ── Checkout core state ───────────────────────────────────────────────────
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

  // ── Address modal state ───────────────────────────────────────────────────
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [addressModalTab, setAddressModalTab] = useState<'list' | 'add'>('list')
  const [allAddresses, setAllAddresses] = useState<UserAddress[]>([])
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null)
  const [newLabel, setNewLabel] = useState('')
  const [newFullAddress, setNewFullAddress] = useState('')
  const [newLat, setNewLat] = useState(0)
  const [newLng, setNewLng] = useState(0)
  const [isGeoLoading, setIsGeoLoading] = useState(false)
  const [isSavingAddress, setIsSavingAddress] = useState(false)
  const [newAddressError, setNewAddressError] = useState<string | null>(null)

  // ── Grouped checkout items ────────────────────────────────────────────────
  const groupedItems = useMemo(() => {
    return checkoutItems.reduce((acc, item) => {
      const sId = (item.product as any).store_id || item.product.store_id || 'unknown'
      const sName = (item.product as any).store?.store_name || (item.product as any).store_name || item.product.store_name || 'Toko'
      if (!acc[sId]) acc[sId] = { storeName: sName, items: [] }
      acc[sId].items.push(item)
      return acc
    }, {} as Record<string, { storeName: string; items: typeof checkoutItems }>)
  }, [checkoutItems])

  // ── Init effect (store distances + delivery slots) ────────────────────────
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

        // Ambil data delivery_time_slots dari tabel stores
        const firstItem = checkoutItems[0]
        const storeId = firstItem?.product?.store_id || uniqueStoreIds[0]

        if (storeId && storeId !== 'unknown') {
          const { data, error: dbError } = await supabase
            .from('stores')
            .select('delivery_time_slots')
            .eq('id', storeId)
            .single()

          if (!dbError && data) {
            let slots = data.delivery_time_slots

            if (typeof slots === 'string') {
              try {
                if (slots.trim().startsWith('[')) {
                  slots = JSON.parse(slots)
                } else {
                  slots = slots.split(',').map((x: string) => x.trim())
                }
              } catch {
                slots = []
              }
            }

            if (Array.isArray(slots)) {
              setDeliveryTimeSlots(slots)
            } else {
              setDeliveryTimeSlots([])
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

  // ── Fetch user addresses on session ready ─────────────────────────────────
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!session?.user?.id) return

      const { data, error: fetchError } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', session.user.id)

      if (!fetchError && data && data.length > 0) {
        const addresses = data as UserAddress[]
        setAllAddresses(addresses)
        const def = addresses.find(a => a.is_default) || addresses[0]
        if (def) {
          setSelectedAddress(def)
          updateDeliveryLocation(def.latitude, def.longitude, def.full_address)
        }
      }
    }

    fetchAddresses()
  }, [session?.user?.id])

  // ── Checkout core handlers ────────────────────────────────────────────────
  const getDeliveryFee = (sId: string) => {
    const dist = storeDistances[sId]
    if (dist === undefined) return 0
    const store = storesCache[sId]
    const feePerKm = Number(store?.delivery_fee_per_km) || 0
    return Math.max(Math.ceil(dist) * feePerKm, 0)
  }

  const localTotalPrice = checkoutItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const totalDeliveryFee = Object.keys(groupedItems).reduce((sum, sId) => sum + getDeliveryFee(sId), 0)

  // Xendit platform fees (applied per-order for non-COD)
  const ADMIN_FEE   = 8000  // Rp8.000
  const SERVICE_FEE = 2000  // Rp2.000
  const adminFee    = paymentMethod === 'cod' ? 0 : ADMIN_FEE
  const serviceFee  = SERVICE_FEE // always Rp2.000 (for display)
  const platformFeeTotal = paymentMethod === 'cod' ? 0 : (ADMIN_FEE + SERVICE_FEE)
  const grandTotal = localTotalPrice + totalDeliveryFee + platformFeeTotal

  const handleCheckout = async () => {
    if (!address.trim()) { setError('Alamat pengiriman wajib diisi'); return }

    if (deliveryTimeSlots.length > 0 && !selectedDeliveryTime) {
      setError('Silakan pilih jam pengiriman')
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
          delivery_time: selectedDeliveryTime,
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
        const order = results[0].order
        if (paymentMethod === 'cod') {
          // COD: go directly to order detail
          router.push(`/dashboard/pesanan/${order.id}`)
        } else if (order.payment_url) {
          // Non-COD: redirect to Xendit payment URL
          window.location.href = order.payment_url
        } else {
          // Fallback if payment_url is missing
          router.push(`/dashboard/pesanan/${order.id}`)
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

  // ── Address modal handlers ────────────────────────────────────────────────
  const openModal = () => {
    setAddressModalTab('list')
    setIsAddressModalOpen(true)
  }

  const handleSelectAddress = (addr: UserAddress) => {
    setSelectedAddress(addr)
    updateDeliveryLocation(addr.latitude, addr.longitude, addr.full_address)
    setIsAddressModalOpen(false)
  }

  const handleMapChange = async (lat: number, lng: number) => {
    setNewLat(lat)
    setNewLng(lng)
    const addr = await reverseGeocode(lat, lng)
    if (addr) setNewFullAddress(addr)
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) return
    setIsGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setNewLat(lat)
        setNewLng(lng)
        const addr = await reverseGeocode(lat, lng)
        if (addr) setNewFullAddress(addr)
        setIsGeoLoading(false)
      },
      () => setIsGeoLoading(false)
    )
  }

  const handleSaveNewAddress = async () => {
    setNewAddressError(null)
    if (!newLabel.trim()) {
      setNewAddressError('Label alamat wajib diisi')
      return
    }
    if (!newFullAddress.trim()) {
      setNewAddressError('Pilih lokasi pada peta atau gunakan lokasi saat ini')
      return
    }
    if (!session?.user?.id) return

    setIsSavingAddress(true)
    try {
      const { data, error: insertError } = await supabase
        .from('user_addresses')
        .insert({
          user_id: session.user.id,
          label: newLabel.trim(),
          full_address: newFullAddress.trim(),
          latitude: newLat,
          longitude: newLng,
          is_default: false,
        })
        .select()
        .single()

      if (insertError) throw insertError

      const newAddr = data as UserAddress
      setAllAddresses(prev => [...prev, newAddr])
      setSelectedAddress(newAddr)
      updateDeliveryLocation(newAddr.latitude, newAddr.longitude, newAddr.full_address)
      setIsAddressModalOpen(false)

      // Reset form
      setNewLabel('')
      setNewFullAddress('')
      setNewLat(0)
      setNewLng(0)
    } catch (err: any) {
      setNewAddressError(err.message || 'Gagal menyimpan alamat. Coba lagi.')
    } finally {
      setIsSavingAddress(false)
    }
  }

  return {
    checkoutItems,
    groupedItems,
    storesCache,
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
    adminFee,
    serviceFee,
    platformFeeTotal,
    grandTotal,
    handleCheckout,
    updateDeliveryLocation,
    // Address modal
    isAddressModalOpen, setIsAddressModalOpen,
    addressModalTab, setAddressModalTab,
    allAddresses,
    selectedAddress,
    newLabel, setNewLabel,
    newFullAddress, setNewFullAddress,
    newLat,
    newLng,
    isGeoLoading,
    isSavingAddress,
    newAddressError,
    openModal,
    handleSelectAddress,
    handleMapChange,
    handleGetCurrentLocation,
    handleSaveNewAddress,
  }
}

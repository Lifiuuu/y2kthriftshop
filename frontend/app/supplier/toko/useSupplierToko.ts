'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'

export const storeSchema = z.object({
  store_name: z.string().min(3, 'Nama toko minimal 3 karakter'),
  description: z.string().optional(),
  address: z.string().min(10, 'Alamat terlalu pendek, berikan alamat lengkap'),
  location_lat: z.number().refine(v => v !== 0, 'Silakan pilih lokasi di peta'),
  location_long: z.number().refine(v => v !== 0, 'Silakan pilih lokasi di peta'),
})

export type StoreFormValues = z.infer<typeof storeSchema>

export function useSupplierToko() {
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  // Map search
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // File uploads
  const [proofOfLandImage, setProofOfLandImage] = useState<File | null>(null)
  const [qrisImage, setQrisImage] = useState<File | null>(null)

  // Payment
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountOwner, setAccountOwner] = useState('')

  // Logistics
  const [deliveryFeePerKm, setDeliveryFeePerKm] = useState<string>('')
  const [deliveryTimeSlots, setDeliveryTimeSlots] = useState<string[]>([''])

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors, isDirty }, reset,
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: { location_lat: 0, location_long: 0 },
  })

  const lat = watch('location_lat')
  const lng = watch('location_long')

  useEffect(() => { loadStore() }, [])

  const loadStore = async () => {
    try {
      const res = await api.stores.my()
      if (res.store) {
        setStore(res.store)
        reset({
          store_name: res.store.store_name,
          description: res.store.description || '',
          address: res.store.address,
          location_lat: res.store.location_lat || 0,
          location_long: res.store.location_long || 0,
        })
      }
    } catch (err) {
      console.error('Failed to load store', err)
    } finally {
      setIsLoading(false)
    }
  }

  // ── Geolocation ───────────────────────────────────────────────────────────

  const fetchAddressFromCoords = async (latitude: number, longitude: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
      const data = await res.json()
      if (data?.address) {
        const addr = data.address
        const parts = [addr.road, addr.village || addr.suburb, addr.county || addr.city, addr.state].filter(Boolean)
        setValue('address', parts.join(', '), { shouldDirty: true })
      }
    } catch (e) { console.error('Reverse geocoding failed', e) }
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) { alert('Geolokasi tidak didukung oleh browser Anda.'); return }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setValue('location_lat', latitude, { shouldDirty: true })
        setValue('location_long', longitude, { shouldDirty: true })
        fetchAddressFromCoords(latitude, longitude)
      },
      () => { alert('Gagal mengambil lokasi. Pastikan izin lokasi diberikan.') }
    )
  }

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=id`)
      setSearchResults(await res.json())
    } catch (e) { console.error('Search failed', e) }
    finally { setIsSearching(false) }
  }

  const handleSelectSearchResult = (result: any) => {
    const newLat = parseFloat(result.lat)
    const newLng = parseFloat(result.lon)
    setValue('location_lat', newLat, { shouldDirty: true })
    setValue('location_long', newLng, { shouldDirty: true })
    setValue('address', result.display_name, { shouldDirty: true })
    setSearchResults([])
    setSearchQuery('')
  }

  // ── Delivery Time Slots ───────────────────────────────────────────────────

  const handleAddSlot = () => setDeliveryTimeSlots([...deliveryTimeSlots, ''])
  const handleRemoveSlot = (index: number) => {
    const newSlots = [...deliveryTimeSlots]
    newSlots.splice(index, 1)
    if (newSlots.length === 0) newSlots.push('')
    setDeliveryTimeSlots(newSlots)
  }
  const handleSlotChange = (index: number, val: string) => {
    const newSlots = [...deliveryTimeSlots]
    newSlots[index] = val
    setDeliveryTimeSlots(newSlots)
  }

  // ── Upload Helper ─────────────────────────────────────────────────────────

  const uploadImageToSupabase = async (file: File, folder: string) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    const { data, error } = await supabase.storage.from('store-assets').upload(fileName, file)
    if (error) throw new Error(`Gagal mengunggah ${file.name}. Pastikan bucket 'store-assets' tersedia. Detail: ${error.message}`)
    const { data: publicUrlData } = supabase.storage.from('store-assets').getPublicUrl(fileName)
    return publicUrlData.publicUrl
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  const onSubmit = async (data: StoreFormValues) => {
    setIsSaving(true)
    setToast(null)
    try {
      let proofUrl: string | null = null
      let qrisUrl: string | null = null
      if (proofOfLandImage) proofUrl = await uploadImageToSupabase(proofOfLandImage, 'proofs')
      if (qrisImage) qrisUrl = await uploadImageToSupabase(qrisImage, 'qris')

      const payload: any = {
        ...data,
        bank_name: bankName,
        account_number: accountNumber,
        account_owner: accountOwner,
        delivery_fee_per_km: parseFloat(deliveryFeePerKm) || 0,
        delivery_time_slots: deliveryTimeSlots.filter(s => s.trim() !== '' && s !== ' - '),
      }
      if (proofUrl) payload.proof_of_land_image = proofUrl
      if (qrisUrl) payload.qris_image = qrisUrl

      if (store) {
        const res = await api.stores.update(store.id, payload)
        setStore(res.store)
        reset(data)
        setToast({ msg: 'Data toko berhasil diperbarui.', type: 'success' })
      } else {
        const res = await api.stores.create(payload)
        setStore(res.store)
        reset(data)
        setToast({ msg: 'Toko berhasil dibuat! Menunggu verifikasi admin.', type: 'success' })
      }
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menyimpan data toko.', type: 'error' })
    } finally {
      setIsSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const hasChanges = isDirty || proofOfLandImage !== null || qrisImage !== null || bankName !== '' || deliveryFeePerKm !== ''

  return {
    store, isLoading, isSaving, toast, hasChanges,
    // Map
    lat, lng, searchQuery, setSearchQuery, searchResults, isSearching,
    handleGetCurrentLocation, handleSearchLocation, handleSelectSearchResult,
    setValue,
    // Form
    register, handleSubmit, errors, reset,
    // File uploads
    proofOfLandImage, setProofOfLandImage,
    qrisImage, setQrisImage,
    // Payment
    bankName, setBankName,
    accountNumber, setAccountNumber,
    accountOwner, setAccountOwner,
    // Logistics
    deliveryFeePerKm, setDeliveryFeePerKm,
    deliveryTimeSlots,
    handleAddSlot, handleRemoveSlot, handleSlotChange,
    onSubmit,
  }
}

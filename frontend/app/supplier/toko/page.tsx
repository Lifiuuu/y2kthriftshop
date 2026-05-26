'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api, Store } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Store as StoreIcon, MapPin, Loader2, Info, UploadCloud, Trash2, Plus, Search } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamically import map to avoid SSR window errors
const MapPicker = dynamic(() => import('@/components/MapPicker'), { 
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 rounded-lg animate-pulse flex items-center justify-center text-gray-400">Memuat Peta...</div>
})

const storeSchema = z.object({
  store_name: z.string().min(3, 'Nama toko minimal 3 karakter'),
  description: z.string().optional(),
  address: z.string().min(10, 'Alamat terlalu pendek, berikan alamat lengkap'),
  location_lat: z.number().refine(v => v !== 0, 'Silakan pilih lokasi di peta'),
  location_long: z.number().refine(v => v !== 0, 'Silakan pilih lokasi di peta'),
})

type StoreFormValues = z.infer<typeof storeSchema>

export default function SupplierStorePage() {
  const { profile } = useAuth()
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<{msg: string, type: 'success'|'error'} | null>(null)

  // Map Search States
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // File Upload States
  const [proofOfLandImage, setProofOfLandImage] = useState<File | null>(null)
  const [qrisImage, setQrisImage] = useState<File | null>(null)
  
  // Payment States
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountOwner, setAccountOwner] = useState('')
  
  // Logistics States
  const [deliveryFeePerKm, setDeliveryFeePerKm] = useState<string>('')
  const [deliveryTimeSlots, setDeliveryTimeSlots] = useState<string[]>([''])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
    reset
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      location_lat: 0,
      location_long: 0,
    }
  })

  const lat = watch('location_lat')
  const lng = watch('location_long')

  useEffect(() => {
    loadStore()
  }, [])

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
        
        // Mock loading existing extra fields if they existed in the response
        // setBankName(res.store.bank_name || '')
        // ... etc. (Assuming api.stores.my() returns these fields eventually)
      }
    } catch (err) {
      console.error('Failed to load store', err)
    } finally {
      setIsLoading(false)
    }
  }

  // --- Map & Geolocation Features ---

  const fetchAddressFromCoords = async (latitude: number, longitude: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
      const data = await res.json()
      if (data && data.address) {
        const addr = data.address
        const parts = [
          addr.road,
          addr.village || addr.suburb,
          addr.county || addr.city,
          addr.state
        ].filter(Boolean)
        setValue('address', parts.join(', '), { shouldDirty: true })
      }
    } catch (e) {
      console.error('Reverse geocoding failed', e)
    }
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolokasi tidak didukung oleh browser Anda.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setValue('location_lat', latitude, { shouldDirty: true })
        setValue('location_long', longitude, { shouldDirty: true })
        fetchAddressFromCoords(latitude, longitude)
      },
      (err) => {
        alert('Gagal mengambil lokasi. Pastikan izin lokasi diberikan.')
      }
    )
  }

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=id`)
      const data = await res.json()
      setSearchResults(data)
    } catch (e) {
      console.error('Search failed', e)
    } finally {
      setIsSearching(false)
    }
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

  // --- Logistics Slots Features ---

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

  // --- File Upload Helper ---
  
  const uploadImageToSupabase = async (file: File, folder: string) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('store-assets')
      .upload(fileName, file)

    if (error) {
      console.error('Supabase upload error:', error)
      throw new Error(`Gagal mengunggah ${file.name}. Pastikan bucket 'store-assets' tersedia. Detail: ${error.message}`)
    }

    const { data: publicUrlData } = supabase.storage
      .from('store-assets')
      .getPublicUrl(fileName)

    return publicUrlData.publicUrl
  }

  // --- Submit Handler ---

  const onSubmit = async (data: StoreFormValues) => {
    setIsSaving(true)
    setToast(null)
    
    try {
      let proofUrl = null
      let qrisUrl = null

      if (proofOfLandImage) {
        proofUrl = await uploadImageToSupabase(proofOfLandImage, 'proofs')
      }
      if (qrisImage) {
        qrisUrl = await uploadImageToSupabase(qrisImage, 'qris')
      }

      const payload: any = {
        ...data,
        bank_name: bankName,
        account_number: accountNumber,
        account_owner: accountOwner,
        delivery_fee_per_km: parseFloat(deliveryFeePerKm) || 0,
        delivery_time_slots: deliveryTimeSlots.filter(s => s.trim() !== '' && s !== ' - ')
      }

      if (proofUrl) payload.proof_of_land_image = proofUrl
      if (qrisUrl) payload.qris_image = qrisUrl

      // Update or Create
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

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  const hasChanges = isDirty || proofOfLandImage !== null || qrisImage !== null || bankName !== '' || deliveryFeePerKm !== ''

  return (
    <div className="pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <StoreIcon className="w-6 h-6 text-[var(--green-nature)]" />
          Pengaturan Toko
        </h1>
        <p className="text-gray-500 mt-1">
          {store ? 'Perbarui informasi operasional, pembayaran, dan logistik Anda.' : 'Lengkapi profil toko Anda untuk mulai berjualan.'}
        </p>
      </div>

      {store && (
        <div className={`mb-6 p-4 rounded-xl border ${store.verified ? 'bg-green-50 border-green-200 text-green-800' : 'bg-amber-50 border-amber-200 text-amber-800'} flex items-start gap-3`}>
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold">{store.verified ? 'Toko Terverifikasi' : 'Menunggu Verifikasi'}</h3>
            <p className="text-sm mt-1">
              {store.verified 
                ? 'Toko Anda telah diverifikasi. Produk Anda dapat dilihat oleh konsumen dan Anda dapat mengikuti lelang pengadaan.' 
                : 'Toko Anda sedang dalam antrean verifikasi admin. Anda belum dapat menjual produk atau menawar lelang hingga proses ini selesai.'}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* 1. Basic Info */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">1. Informasi Dasar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="input-label">Nama Toko / Usaha</label>
              <input 
                type="text" 
                className={`input ${errors.store_name ? 'error' : ''}`}
                placeholder="Misal: Sayur Segar Pak Budi"
                {...register('store_name')}
              />
              {errors.store_name && <p className="input-error">{errors.store_name.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="input-label">Deskripsi Usaha</label>
              <textarea 
                className="input min-h-[100px]"
                placeholder="Ceritakan tentang hasil tani/ternak Anda..."
                {...register('description')}
              />
            </div>
          </div>
        </div>

        {/* 2. Business Verification */}
        <div className="card p-6 md:p-8 bg-blue-50/30 border border-blue-100">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-blue-900">2. Verifikasi Lahan / Usaha</h2>
          <div className="space-y-4">
            <div>
              <label className="input-label">Foto Bukti Lahan / Usaha</label>
              <p className="text-sm text-gray-500 mb-3">Unggah foto lahan tani atau area usaha Anda untuk mempercepat proses verifikasi. (Gambar akan diunggah ke cloud).</p>
              
              <div className="relative border-2 border-dashed border-blue-300 rounded-xl p-8 text-center hover:bg-white transition-colors bg-blue-50/50">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setProofOfLandImage(e.target.files?.[0] || null)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                  <UploadCloud className="w-10 h-10 text-blue-400" />
                  <span className="text-sm font-semibold text-blue-800">
                    {proofOfLandImage ? proofOfLandImage.name : 'Klik atau seret gambar ke sini'}
                  </span>
                  <span className="text-xs text-blue-600">Maks. 5MB (JPG, PNG)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Location Info (Smart Geolocation) */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">3. Lokasi Cerdas</h2>
          <div className="space-y-6">
            
            <div>
              <div className="mb-4">
                <label className="input-label">Cari Lokasi di Peta</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    className="input flex-1" 
                    placeholder="Ketik nama jalan atau daerah..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleSearchLocation()
                      }
                    }}
                  />
                  <button 
                    type="button" 
                    onClick={handleSearchLocation}
                    className="btn btn-primary"
                    disabled={isSearching}
                  >
                    {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  </button>
                </div>
                {searchResults.length > 0 && (
                  <div className="mt-2 border rounded-lg max-h-60 overflow-y-auto bg-white shadow-lg relative z-10">
                    {searchResults.map((res, idx) => (
                      <div 
                        key={idx} 
                        className="p-3 hover:bg-gray-50 border-b last:border-b-0 cursor-pointer text-sm text-gray-700"
                        onClick={() => handleSelectSearchResult(res)}
                      >
                        {res.display_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between mb-3">
                <label className="input-label flex items-center gap-2 mb-0">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  Titik Koordinat Peta
                </label>
                <button 
                  type="button" 
                  onClick={handleGetCurrentLocation}
                  className="btn btn-outline text-sm py-1.5 px-3 flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" /> Gunakan Lokasi Saat Ini
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-3">
                Pilih lokasi di peta atau gunakan fitur pencarian di atas untuk mendapatkan titik akurat. Koordinat mentah disembunyikan.
              </p>
              
              <MapPicker 
                lat={lat} 
                lng={lng} 
                onChange={(newLat, newLng) => {
                  setValue('location_lat', newLat, { shouldDirty: true })
                  setValue('location_long', newLng, { shouldDirty: true })
                }}
              />
              {(errors.location_lat || errors.location_long) && (
                <p className="input-error mt-2">Anda wajib memindahkan pin peta ke lokasi toko Anda.</p>
              )}
            </div>

            <div>
              <label className="input-label">Alamat Lengkap</label>
              <textarea 
                className={`input min-h-[80px] ${errors.address ? 'error' : ''}`}
                placeholder="Jl. Raya Desa No. 123, Kecamatan, Kabupaten..."
                {...register('address')}
              />
              <p className="text-xs text-gray-500 mt-1">Alamat ini akan terisi otomatis saat Anda menggunakan Pencarian Peta atau Lokasi Saat Ini.</p>
              {errors.address && <p className="input-error">{errors.address.message}</p>}
            </div>

          </div>
        </div>

        {/* 4. Payment Setup */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">4. Pengaturan Pembayaran</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="input-label">Nama Bank</label>
              <input 
                type="text" 
                className="input" 
                placeholder="BCA / Mandiri / BRI"
                value={bankName}
                onChange={e => setBankName(e.target.value)}
              />
            </div>
            <div>
              <label className="input-label">Nomor Rekening</label>
              <input 
                type="text" 
                className="input" 
                placeholder="1234567890"
                value={accountNumber}
                onChange={e => setAccountNumber(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Nama Pemilik Rekening</label>
              <input 
                type="text" 
                className="input" 
                placeholder="Sesuai buku tabungan"
                value={accountOwner}
                onChange={e => setAccountOwner(e.target.value)}
              />
            </div>
            
            <div className="md:col-span-2 mt-2 border-t pt-4">
              <label className="input-label">Upload Barcode QRIS (Opsional)</label>
              <p className="text-sm text-gray-500 mb-3">Jika Anda memiliki toko fisik, pelanggan dapat membayar via QRIS. (File diunggah ke Storage)</p>
              <div className="flex items-center gap-4">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setQrisImage(e.target.files?.[0] || null)}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--green-nature)] file:text-white hover:file:bg-emerald-600 cursor-pointer"
                />
                {qrisImage && <span className="text-sm font-semibold text-gray-800">{qrisImage.name}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Logistics Settings */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">5. Logistik & Pengiriman</h2>
          <div className="space-y-6">
            <div>
              <label className="input-label">Biaya Ongkir per Kilometer (Rp)</label>
              <input 
                type="number" 
                className="input max-w-xs font-mono text-lg" 
                placeholder="5000"
                value={deliveryFeePerKm}
                onChange={e => setDeliveryFeePerKm(e.target.value)}
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">Masukkan angka 0 jika Anda memberikan gratis ongkir. Contoh: 5000</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2 border-b pb-2">
                <label className="input-label mb-0">Jam Pengiriman Tersedia</label>
                <button 
                  type="button" 
                  onClick={handleAddSlot}
                  className="btn btn-outline text-sm py-1.5 px-3 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Tambah Jam
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">Tambahkan rentang waktu kapan Anda siap memproses dan mengirimkan pesanan.</p>
              
              <div className="space-y-3">
                {deliveryTimeSlots.map((slot, idx) => {
                  const [start = '', end = ''] = slot.includes(' - ') ? slot.split(' - ') : ['', '']
                  return (
                  <div key={idx} className="flex gap-2 items-center">
                    <input 
                      type="time" 
                      className="input w-32 font-medium text-center" 
                      value={start}
                      onChange={e => handleSlotChange(idx, `${e.target.value} - ${end}`)}
                    />
                    <span className="text-gray-500 font-bold">s/d</span>
                    <input 
                      type="time" 
                      className="input w-32 font-medium text-center" 
                      value={end}
                      onChange={e => handleSlotChange(idx, `${start} - ${e.target.value}`)}
                    />
                    <button 
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                )})}
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white p-4 border-t shadow-[0_-4px_10px_rgba(0,0,0,0.05)] flex justify-end gap-4 rounded-xl z-20">
          <button 
            type="submit" 
            className="btn btn-primary px-8 text-lg"
            disabled={isSaving || (!hasChanges && !store)}
          >
            {isSaving && <Loader2 className="w-5 h-5 animate-spin mr-2" />}
            {store ? 'Simpan Pengaturan' : 'Buat Toko Baru'}
          </button>
        </div>

      </form>

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

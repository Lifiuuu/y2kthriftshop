'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api, Store } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Store as StoreIcon, MapPin, Loader2, Info } from 'lucide-react'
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
      }
    } catch (err) {
      console.error('Failed to load store', err)
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: StoreFormValues) => {
    setIsSaving(true)
    setToast(null)
    
    try {
      if (store) {
        const res = await api.stores.update(store.id, data)
        setStore(res.store)
        reset(data) // clear isDirty
        setToast({ msg: 'Data toko berhasil diperbarui.', type: 'success' })
      } else {
        const res = await api.stores.create(data)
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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <StoreIcon className="w-6 h-6 text-[var(--green-nature)]" />
          Pengaturan Toko
        </h1>
        <p className="text-gray-500 mt-1">
          {store ? 'Perbarui informasi dan lokasi operasional Anda.' : 'Lengkapi profil toko Anda untuk mulai berjualan.'}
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

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 md:p-8 space-y-8">
        
        {/* Basic Info */}
        <div>
          <h2 className="text-lg font-bold mb-4 border-b pb-2">Informasi Dasar</h2>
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

        {/* Location Info */}
        <div>
          <h2 className="text-lg font-bold mb-4 border-b pb-2">Lokasi & Pengiriman</h2>
          <div className="space-y-6">
            
            <div>
              <label className="input-label">Alamat Lengkap</label>
              <textarea 
                className={`input min-h-[80px] ${errors.address ? 'error' : ''}`}
                placeholder="Jl. Raya Desa No. 123, Kecamatan, Kabupaten..."
                {...register('address')}
              />
              {errors.address && <p className="input-error">{errors.address.message}</p>}
            </div>

            <div>
              <label className="input-label flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                Titik Koordinat Peta (Pin Lokasi)
              </label>
              <p className="text-sm text-gray-500 mb-3">
                Geser pin merah pada peta di bawah ini ke lokasi tepat lahan atau gudang Anda. Koordinat ini digunakan untuk menghitung jarak dan biaya ongkos kirim ke konsumen.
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
              
              {lat !== 0 && (
                <div className="mt-3 flex gap-4 text-sm font-mono text-gray-600 bg-gray-50 p-2 rounded border">
                  <span>Lat: {lat.toFixed(6)}</span>
                  <span>Lng: {lng.toFixed(6)}</span>
                </div>
              )}
            </div>

          </div>
        </div>

        <div className="pt-4 border-t flex justify-end">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isSaving || (!isDirty && !!store)}
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            {store ? 'Simpan Perubahan' : 'Buat Toko'}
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

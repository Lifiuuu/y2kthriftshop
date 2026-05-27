'use client'

import { Store as StoreIcon, MapPin, Loader2, Info, UploadCloud, Trash2, Plus, Search } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useSupplierToko } from './useSupplierToko'
import { useEffect, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import type { StoreFormValues } from './useSupplierToko'

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-gray-100 rounded-lg animate-pulse flex items-center justify-center text-gray-400">Memuat Peta...</div>,
})

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  verifiedBanner: 'mb-6 p-4 rounded-xl border bg-green-50 border-green-200 text-green-800 flex items-start gap-3',
  pendingBanner: 'mb-6 p-4 rounded-xl border bg-amber-50 border-amber-200 text-amber-800 flex items-start gap-3',
  uploadDropZone: 'relative border-2 border-dashed border-blue-300 rounded-xl p-8 text-center hover:bg-white transition-colors bg-blue-50/50',
  paymentSection: 'card p-6 md:p-8',
  timeSlotRow: 'flex gap-2 items-center',
  stickyBar: 'sticky bottom-0 bg-white p-4 border-t shadow-[0_-4px_10px_rgba(0,0,0,0.05)] flex justify-end gap-4 rounded-xl z-20',
  fileInput: 'file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--green-nature)] file:text-white hover:file:bg-emerald-600 cursor-pointer',
  removeSlotBtn: 'p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierStorePage() {
  const {
    store, previewData, isLoading, isSaving, toast, hasChanges,
    lat, lng, searchQuery, setSearchQuery, searchResults, isSearching,
    handleGetCurrentLocation, handleSearchLocation, handleSelectSearchResult,
    setValue,
    register, handleSubmit, errors,
    proofOfLandImage, setProofOfLandImage,
    qrisImage, setQrisImage,
    bankName, setBankName,
    accountNumber, setAccountNumber,
    accountOwner, setAccountOwner,
    deliveryFeePerKm, setDeliveryFeePerKm,
    deliveryTimeSlots,
    handleAddSlot, handleRemoveSlot, handleSlotChange,
    onSubmit,
  } = useSupplierToko()

  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [validationMsg, setValidationMsg] = useState<string | null>(null)

  useEffect(() => {
    if (store) {
      setIsPreviewMode(true)
    }
  }, [store])

  const preview = previewData || (store as any)
  const previewDeliverySlots = (() => {
    const value = preview?.delivery_time_slots
    if (Array.isArray(value)) {
      return value.filter((slot) => typeof slot === 'string' && slot.trim() !== '')
    }
    if (typeof value === 'string') {
      const text = value.trim()
      if (!text) return []

      if (text.startsWith('[') && text.endsWith(']')) {
        try {
          const parsed = JSON.parse(text)
          return Array.isArray(parsed)
            ? parsed.filter((slot) => typeof slot === 'string' && slot.trim() !== '')
            : []
        } catch {
          // fall through to delimiter split
        }
      }

      return text
        .split(/[,;]+/)
        .map((slot) => slot.trim())
        .filter(Boolean)
    }
    return []
  })()

  const handleSaveStore = async (data: any) => {
    setValidationMsg(null)
    const success = await onSubmit(data)
    if (success) {
      setIsPreviewMode(true)
    }
  }

  const handleInvalidSubmit = (formErrors: FieldErrors<StoreFormValues>) => {
    const firstError = Object.values(formErrors)[0]
    const message = firstError?.message ? String(firstError.message) : 'Form belum lengkap. Cek kembali data wajib.'
    setValidationMsg(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  return (
    <div className="pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <StoreIcon className="w-6 h-6 text-[var(--green-nature)]" /> Pengaturan Toko
        </h1>
        <p className="text-gray-500 mt-1">
          {store ? 'Perbarui informasi operasional, pembayaran, dan logistik Anda.' : 'Lengkapi profil toko Anda untuk mulai berjualan.'}
        </p>
      </div>

      {store && (
        <div className={store.verified ? styles.verifiedBanner : styles.pendingBanner}>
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

      {validationMsg && (
        <div className="mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm">
          {validationMsg}
        </div>
      )}

      {isPreviewMode && store ? (
        <div className="space-y-6">
          <div className="card p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Preview Toko</h2>
                <p className="text-sm text-gray-500 mt-1">Ini adalah ringkasan data toko Anda. Klik "Edit Toko" untuk mengubah data.</p>
              </div>
              <button type="button" onClick={() => setIsPreviewMode(false)} className="btn btn-outline">
                Edit Toko
              </button>
            </div>
          </div>

          <div className="card p-6 md:p-8">
            <h3 className="font-bold text-gray-900 mb-4">Informasi Dasar</h3>
            <div className="space-y-3 text-sm">
              <p><span className="font-semibold text-gray-700">Nama Toko:</span> {preview?.store_name || '-'}</p>
              <p><span className="font-semibold text-gray-700">Deskripsi:</span> {preview?.description || '-'}</p>
              <p><span className="font-semibold text-gray-700">Alamat:</span> {preview?.address || '-'}</p>
              <p><span className="font-semibold text-gray-700">Koordinat:</span> {preview?.location_lat || '-'}, {preview?.location_long || '-'}</p>
            </div>
          </div>

          <div className="card p-6 md:p-8">
            <h3 className="font-bold text-gray-900 mb-4">Foto Verifikasi & Pembayaran</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Foto Bukti Lahan / Usaha</p>
                {preview?.proof_of_land_image ? (
                  <img src={preview.proof_of_land_image} alt="Bukti lahan/usaha" className="w-full h-56 object-cover rounded-lg border" />
                ) : (
                  <div className="h-56 rounded-lg border border-dashed bg-gray-50 flex items-center justify-center text-sm text-gray-400">Belum ada foto bukti</div>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Foto QRIS</p>
                {preview?.qris_image ? (
                  <img src={preview.qris_image} alt="QRIS" className="w-full h-56 object-cover rounded-lg border" />
                ) : (
                  <div className="h-56 rounded-lg border border-dashed bg-gray-50 flex items-center justify-center text-sm text-gray-400">Belum ada foto QRIS</div>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6 md:p-8">
            <h3 className="font-bold text-gray-900 mb-4">Pembayaran & Logistik</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <p><span className="font-semibold text-gray-700">Nama Bank:</span> {preview?.bank_name || '-'}</p>
              <p><span className="font-semibold text-gray-700">No. Rekening:</span> {preview?.account_number || '-'}</p>
              <p><span className="font-semibold text-gray-700">Pemilik Rekening:</span> {preview?.account_owner || '-'}</p>
              <p><span className="font-semibold text-gray-700">Ongkir per KM:</span> Rp{Number(preview?.delivery_fee_per_km || 0).toLocaleString('id-ID')}</p>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Jam Pengiriman</p>
              {previewDeliverySlots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {previewDeliverySlots.map((slot: string, idx: number) => (
                    <span key={idx} className="px-3 py-1.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">{slot}</span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">Belum ada jadwal pengiriman.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
      <form onSubmit={handleSubmit(handleSaveStore, handleInvalidSubmit)} className="space-y-6">

        {/* 1. Basic Info */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">1. Informasi Dasar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="input-label">Nama Toko / Usaha</label>
              <input type="text" className={`input ${errors.store_name ? 'error' : ''}`} placeholder="Misal: Sayur Segar Pak Budi" {...register('store_name')} />
              {errors.store_name && <p className="input-error">{errors.store_name.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Deskripsi Usaha</label>
              <textarea className="input min-h-[100px]" placeholder="Ceritakan tentang hasil tani/ternak Anda..." {...register('description')} />
            </div>
          </div>
        </div>

        {/* 2. Business Verification */}
        <div className="card p-6 md:p-8 bg-blue-50/30 border border-blue-100">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-blue-900">2. Verifikasi Lahan / Usaha</h2>
          <div>
            <label className="input-label">Foto Bukti Lahan / Usaha</label>
            <p className="text-sm text-gray-500 mb-3">Unggah foto lahan tani atau area usaha Anda untuk mempercepat proses verifikasi.</p>
            <div className={styles.uploadDropZone}>
              <input type="file" accept="image/*" onChange={(e) => setProofOfLandImage(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                <UploadCloud className="w-10 h-10 text-blue-400" />
                <span className="text-sm font-semibold text-blue-800">{proofOfLandImage ? proofOfLandImage.name : 'Klik atau seret gambar ke sini'}</span>
                <span className="text-xs text-blue-600">Maks. 5MB (JPG, PNG)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Smart Location */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">3. Lokasi Cerdas</h2>
          <div className="space-y-6">
            <div>
              <label className="input-label">Cari Lokasi di Peta</label>
              <div className="flex gap-2">
                <input type="text" className="input flex-1" placeholder="Ketik nama jalan atau daerah..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSearchLocation() } }} />
                <button type="button" onClick={handleSearchLocation} className="btn btn-primary" disabled={isSearching}>
                  {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className="mt-2 border rounded-lg max-h-60 overflow-y-auto bg-white shadow-lg relative z-10">
                  {searchResults.map((res, idx) => (
                    <div key={idx} className="p-3 hover:bg-gray-50 border-b last:border-b-0 cursor-pointer text-sm text-gray-700"
                      onClick={() => handleSelectSearchResult(res)}>{res.display_name}</div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="input-label flex items-center gap-2 mb-0">
                  <MapPin className="w-4 h-4 text-gray-500" /> Titik Koordinat Peta
                </label>
                <button type="button" onClick={handleGetCurrentLocation} className="btn btn-outline text-sm py-1.5 px-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Gunakan Lokasi Saat Ini
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-3">Pilih lokasi di peta atau gunakan fitur pencarian di atas untuk mendapatkan titik akurat.</p>
              <MapPicker lat={lat} lng={lng} onChange={(newLat, newLng) => {
                setValue('location_lat', newLat, { shouldDirty: true })
                setValue('location_long', newLng, { shouldDirty: true })
              }} />
              {(errors.location_lat || errors.location_long) && <p className="input-error mt-2">Anda wajib memindahkan pin peta ke lokasi toko Anda.</p>}
            </div>

            <div>
              <label className="input-label">Alamat Lengkap</label>
              <textarea className={`input min-h-[80px] ${errors.address ? 'error' : ''}`} placeholder="Jl. Raya Desa No. 123, Kecamatan, Kabupaten..." {...register('address')} />
              <p className="text-xs text-gray-500 mt-1">Alamat ini akan terisi otomatis saat Anda menggunakan Pencarian Peta atau Lokasi Saat Ini.</p>
              {errors.address && <p className="input-error">{errors.address.message}</p>}
            </div>
          </div>
        </div>

        {/* 4. Payment */}
        <div className={styles.paymentSection}>
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">4. Pengaturan Pembayaran</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="input-label">Nama Bank</label>
              <input type="text" className="input" placeholder="BCA / Mandiri / BRI" value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </div>
            <div>
              <label className="input-label">Nomor Rekening</label>
              <input type="text" className="input" placeholder="1234567890" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="input-label">Nama Pemilik Rekening</label>
              <input type="text" className="input" placeholder="Sesuai buku tabungan" value={accountOwner} onChange={(e) => setAccountOwner(e.target.value)} />
            </div>
            <div className="md:col-span-2 mt-2 border-t pt-4">
              <label className="input-label">Upload Barcode QRIS (Opsional)</label>
              <p className="text-sm text-gray-500 mb-3">Jika Anda memiliki toko fisik, pelanggan dapat membayar via QRIS.</p>
              <div className="flex items-center gap-4">
                <input type="file" accept="image/*" onChange={(e) => setQrisImage(e.target.files?.[0] || null)} className={styles.fileInput} />
                {qrisImage && <span className="text-sm font-semibold text-gray-800">{qrisImage.name}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Logistics */}
        <div className="card p-6 md:p-8">
          <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">5. Logistik & Pengiriman</h2>
          <div className="space-y-6">
            <div>
              <label className="input-label">Biaya Ongkir per Kilometer (Rp)</label>
              <input type="number" className="input max-w-xs font-mono text-lg" placeholder="5000"
                value={deliveryFeePerKm} onChange={(e) => setDeliveryFeePerKm(e.target.value)} min="0" />
              <p className="text-xs text-gray-500 mt-1">Masukkan angka 0 jika Anda memberikan gratis ongkir.</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2 border-b pb-2">
                <label className="input-label mb-0">Jam Pengiriman Tersedia</label>
                <button type="button" onClick={handleAddSlot} className="btn btn-outline text-sm py-1.5 px-3 flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Tambah Jam
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">Tambahkan rentang waktu kapan Anda siap memproses dan mengirimkan pesanan.</p>
              <div className="space-y-3">
                {(Array.isArray(deliveryTimeSlots) ? deliveryTimeSlots : ['']).map((slot, idx) => {
                  const [start = '', end = ''] = slot.includes(' - ') ? slot.split(' - ') : ['', '']
                  return (
                    <div key={idx} className={styles.timeSlotRow}>
                      <input type="time" className="input w-32 font-medium text-center" value={start}
                        onChange={(e) => handleSlotChange(idx, `${e.target.value} - ${end}`)} />
                      <span className="text-gray-500 font-bold">s/d</span>
                      <input type="time" className="input w-32 font-medium text-center" value={end}
                        onChange={(e) => handleSlotChange(idx, `${start} - ${e.target.value}`)} />
                      <button type="button" onClick={() => handleRemoveSlot(idx)} className={styles.removeSlotBtn}>
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.stickyBar}>
          <button type="submit" className="btn btn-primary px-8 text-lg" disabled={isSaving || (!hasChanges && !store)}>
            {isSaving && <Loader2 className="w-5 h-5 animate-spin mr-2" />}
            {store ? 'Simpan Pengaturan' : 'Buat Toko Baru'}
          </button>
        </div>

      </form>
      )}

      {toast && <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>{toast.msg}</div>}
    </div>
  )
}

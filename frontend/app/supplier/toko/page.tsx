'use client'

import { Store as StoreIcon, MapPin, Loader2, Info, UploadCloud, Trash2, Plus, Search, ShieldCheck } from 'lucide-react'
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
  verifiedBanner: 'mb-6 p-5 rounded-3xl border bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100 text-emerald-900 flex items-start gap-4 shadow-sm',
  pendingBanner: 'mb-6 p-5 rounded-3xl border bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100 text-amber-900 flex items-start gap-4 shadow-sm',
  uploadDropZone: 'relative border-2 border-dashed border-emerald-200 rounded-3xl p-10 text-center hover:bg-emerald-50/50 hover:border-emerald-400 transition-all duration-300 bg-slate-50/50 group overflow-hidden',
  paymentSection: 'bg-white rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100',
  cardSection: 'bg-white rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100',
  timeSlotRow: 'flex gap-3 items-center',
  stickyBar: 'sticky bottom-0 bg-white/80 backdrop-blur-md p-5 border-t border-slate-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] flex justify-end gap-4 rounded-t-3xl z-20',
  fileInput: 'file:mr-4 file:py-2.5 file:px-5 file:rounded-2xl file:border-0 file:text-sm file:font-semibold file:bg-[var(--green-nature)] file:text-white hover:file:bg-[#11733a] cursor-pointer transition-colors',
  removeSlotBtn: 'p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 ring-1 ring-transparent hover:ring-red-100',
  inputCapsule: 'w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none',
  inputLabel: 'block mb-2 text-sm font-semibold text-slate-700',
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
        <div className={styles.cardSection}>
          <h2 className="text-lg font-bold mb-6 text-slate-800">1. Informasi Dasar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Nama Toko / Usaha</label>
              <input type="text" className={`${styles.inputCapsule} ${errors.store_name ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Misal: Sayur Segar Pak Budi" {...register('store_name')} />
              {errors.store_name && <p className="input-error">{errors.store_name.message}</p>}
            </div>
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Deskripsi Usaha</label>
              <textarea className={`${styles.inputCapsule} min-h-[120px]`} placeholder="Ceritakan tentang hasil tani/ternak Anda..." {...register('description')} />
            </div>
          </div>
        </div>

        {/* 2. Business Verification */}
        <div className="bg-gradient-to-br from-emerald-50/50 to-teal-50/50 rounded-3xl p-6 md:p-8 border border-emerald-100 shadow-[0_8px_30px_rgba(16,185,129,0.03)]">
          <h2 className="text-lg font-bold mb-6 text-emerald-900 flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> 2. Verifikasi Lahan / Usaha</h2>
          <div>
            <label className={styles.inputLabel}>Foto Bukti Lahan / Usaha (Avatar Toko)</label>
            <p className="text-sm text-slate-500 mb-4">Unggah foto lahan tani atau area usaha Anda untuk mempercepat proses verifikasi.</p>
            <div className={styles.uploadDropZone}>
              <input type="file" accept="image/*" onChange={(e) => setProofOfLandImage(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              {proofOfLandImage ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden pointer-events-none z-0">
                  <img src={URL.createObjectURL(proofOfLandImage)} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : preview?.proof_of_land_image ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden pointer-events-none z-0">
                  <img src={preview.proof_of_land_image} alt="Current" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <span className="text-white font-semibold">Klik untuk mengubah gambar</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none relative z-0">
                  <div className="p-4 bg-emerald-100 text-emerald-600 rounded-full group-hover:scale-110 transition-transform duration-300">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-800">Klik atau seret gambar ke sini</span>
                  <span className="text-xs text-emerald-600/70">Maks. 5MB (JPG, PNG)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Smart Location */}
        <div className={styles.cardSection}>
          <h2 className="text-lg font-bold mb-6 text-slate-800">3. Lokasi Cerdas</h2>
          <div className="space-y-6">
            <div>
              <label className={styles.inputLabel}>Cari Lokasi di Peta</label>
              <div className="flex gap-2">
                <input type="text" className={styles.inputCapsule} placeholder="Ketik nama jalan atau daerah..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSearchLocation() } }} />
                <button type="button" onClick={handleSearchLocation} className="btn btn-primary rounded-2xl" disabled={isSearching}>
                  {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className="mt-2 border border-slate-100 rounded-2xl max-h-60 overflow-y-auto bg-white shadow-xl relative z-10">
                  {searchResults.map((res, idx) => (
                    <div key={idx} className="p-4 hover:bg-slate-50 border-b border-slate-50 last:border-b-0 cursor-pointer text-sm text-slate-700 transition-colors"
                      onClick={() => handleSelectSearchResult(res)}>{res.display_name}</div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-0">
                  <MapPin className="w-4 h-4 text-emerald-500" /> Titik Koordinat Peta
                </label>
                <button type="button" onClick={handleGetCurrentLocation} className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 border border-emerald-200">
                  <MapPin className="w-4 h-4" /> Gunakan Lokasi Saat Ini
                </button>
              </div>
              <p className="text-sm text-slate-500 mb-4">Pilih lokasi di peta atau gunakan fitur pencarian di atas untuk mendapatkan titik akurat.</p>
              <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200">
                <MapPicker lat={lat} lng={lng} onChange={(newLat, newLng) => {
                  setValue('location_lat', newLat, { shouldDirty: true })
                  setValue('location_long', newLng, { shouldDirty: true })
                }} />
              </div>
              {(errors.location_lat || errors.location_long) && <p className="input-error mt-2">Anda wajib memindahkan pin peta ke lokasi toko Anda.</p>}
            </div>

            <div>
              <label className={styles.inputLabel}>Alamat Lengkap</label>
              <textarea className={`${styles.inputCapsule} min-h-[100px] ${errors.address ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Jl. Raya Desa No. 123, Kecamatan, Kabupaten..." {...register('address')} />
              <p className="text-xs text-slate-500 mt-2">Alamat ini akan terisi otomatis saat Anda menggunakan Pencarian Peta atau Lokasi Saat Ini.</p>
              {errors.address && <p className="input-error">{errors.address.message}</p>}
            </div>
          </div>
        </div>

        {/* 4. Payment */}
        <div className={styles.paymentSection}>
          <h2 className="text-lg font-bold mb-6 text-slate-800">4. Pengaturan Pembayaran</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={styles.inputLabel}>Nama Bank <span className="text-red-500">*</span></label>
              <input type="text" className={styles.inputCapsule} placeholder="BCA / Mandiri / BRI" value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </div>
            <div>
              <label className={styles.inputLabel}>Nomor Rekening <span className="text-red-500">*</span></label>
              <input type="text" className={styles.inputCapsule} placeholder="1234567890" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className={styles.inputLabel}>Nama Pemilik Rekening <span className="text-red-500">*</span></label>
              <input type="text" className={styles.inputCapsule} placeholder="Sesuai buku tabungan" value={accountOwner} onChange={(e) => setAccountOwner(e.target.value)} />
            </div>
            
            <div className="md:col-span-2 mt-4 border-t border-slate-100 pt-6">
              <label className={styles.inputLabel}>Upload Barcode QRIS (Opsional)</label>
              <p className="text-sm text-slate-500 mb-4">Jika Anda memiliki toko fisik, pelanggan dapat membayar via QRIS.</p>
              <div className={styles.uploadDropZone}>
                <input type="file" accept="image/*" onChange={(e) => setQrisImage(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                {qrisImage ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden pointer-events-none z-0">
                    <img src={URL.createObjectURL(qrisImage)} alt="Preview QRIS" className="w-full h-full object-cover" />
                  </div>
                ) : preview?.qris_image ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden pointer-events-none z-0">
                    <img src={preview.qris_image} alt="Current QRIS" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span className="text-white font-semibold">Klik untuk mengubah QRIS</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none relative z-0">
                    <div className="p-4 bg-emerald-100 text-emerald-600 rounded-full group-hover:scale-110 transition-transform duration-300">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <span className="text-sm font-semibold text-emerald-800">Klik atau seret gambar QRIS ke sini</span>
                    <span className="text-xs text-emerald-600/70">Maks. 5MB (JPG, PNG)</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 5. Logistics */}
        <div className={styles.cardSection}>
          <h2 className="text-lg font-bold mb-6 text-slate-800">5. Logistik & Pengiriman</h2>
          <div className="space-y-6">
            <div>
              <label className={styles.inputLabel}>Biaya Ongkir per Kilometer (Rp)</label>
              <input type="number" className={`${styles.inputCapsule} max-w-xs font-mono text-lg`} placeholder="5000"
                value={deliveryFeePerKm} onChange={(e) => setDeliveryFeePerKm(e.target.value)} min="0" />
              <p className="text-xs text-slate-500 mt-2">Masukkan angka 0 jika Anda memberikan gratis ongkir.</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
                <label className={`${styles.inputLabel} mb-0`}>Jam Pengiriman Tersedia</label>
                <button type="button" onClick={handleAddSlot} className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Tambah Jam
                </button>
              </div>
              <p className="text-sm text-slate-500 mb-4">Tambahkan rentang waktu kapan Anda siap memproses dan mengirimkan pesanan.</p>
              <div className="space-y-4">
                {(Array.isArray(deliveryTimeSlots) ? deliveryTimeSlots : ['']).map((slot, idx) => {
                  const [start = '', end = ''] = slot.includes(' - ') ? slot.split(' - ') : ['', '']
                  return (
                    <div key={idx} className={styles.timeSlotRow}>
                      <input type="time" className={`${styles.inputCapsule} w-32 font-medium text-center`} value={start}
                        onChange={(e) => handleSlotChange(idx, `${e.target.value} - ${end}`)} />
                      <span className="text-slate-400 font-bold">s/d</span>
                      <input type="time" className={`${styles.inputCapsule} w-32 font-medium text-center`} value={end}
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

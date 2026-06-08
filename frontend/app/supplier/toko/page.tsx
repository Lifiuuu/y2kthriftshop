'use client'

import { Store as StoreIcon, MapPin, Loader2, Info, UploadCloud, Trash2, Plus, Search, ShieldCheck } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useSupplierToko } from './useSupplierToko'
import { useEffect, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import type { StoreFormValues } from './useSupplierToko'

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-[#F4EFE6] rounded-xl animate-pulse flex items-center justify-center text-[#1A3626]/40 border border-[#EAE5D9]">Memuat Peta...</div>,
})

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  verifiedBanner: 'mb-8 p-6 rounded-[2rem] border bg-[#1A3626]/5 border-[#1A3626]/10 text-[#1A3626] flex items-start gap-4 shadow-sm',
  pendingBanner: 'mb-8 p-6 rounded-[2rem] border bg-amber-50/50 border-amber-200 text-amber-900 flex items-start gap-4 shadow-sm',
  uploadDropZone: 'relative border-2 border-dashed border-[#EAE5D9] rounded-2xl p-10 text-center hover:bg-[#F4EFE6]/50 hover:border-amber-400 transition-all duration-300 bg-[#FAFAF8] group overflow-hidden',
  paymentSection: 'bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-[#EAE5D9]',
  cardSection: 'bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-[#EAE5D9]',
  timeSlotRow: 'flex gap-4 items-center',
  stickyBar: 'sticky bottom-0 bg-white/90 backdrop-blur-md p-6 border-t border-[#EAE5D9] shadow-[0_-10px_30px_rgba(0,0,0,0.03)] flex justify-end gap-4 rounded-t-[2rem] z-20',
  removeSlotBtn: 'p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 ring-1 ring-transparent hover:ring-red-100 bg-[#FAFAF8] border border-[#EAE5D9]',
  inputCapsule: 'w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium placeholder:text-[#1A3626]/30 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none',
  inputLabel: 'block mb-2 text-sm font-bold text-[#1A3626]/70 uppercase tracking-widest',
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

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  return (
    <div className="pb-12 font-sans">
      <div className="mb-10 p-8 rounded-[2rem] bg-[#1A3626] border border-[#2A4A38] text-[#F4EFE6] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold flex items-center gap-3 mb-3 !text-[#F4EFE6]">
            <StoreIcon className="w-8 h-8 text-amber-500" /> Profil Produsen Lokal
          </h1>
          <p className="text-[#F4EFE6]/70 max-w-2xl font-medium">
            {store ? 'Kelola identitas usaha, informasi logistik, dan metode pembayaran Anda.' : 'Lengkapi profil lahan atau usaha Anda untuk mulai memasarkan komoditas.'}
          </p>
        </div>
      </div>

      {store && (
        <div className={store.verified ? styles.verifiedBanner : styles.pendingBanner}>
          <div className={`p-3 rounded-xl ${store.verified ? 'bg-[#1A3626]/10' : 'bg-amber-100'} shrink-0 mt-0.5`}>
            {store.verified ? <ShieldCheck className="w-6 h-6 text-[#1A3626]" /> : <Info className="w-6 h-6 text-amber-600" />}
          </div>
          <div>
            <h3 className={`font-serif font-bold text-xl mb-1 ${store.verified ? 'text-[#1A3626]' : 'text-amber-900'}`}>
              {store.verified ? 'Profil Terverifikasi' : 'Menunggu Verifikasi'}
            </h3>
            <p className={`text-sm font-medium leading-relaxed ${store.verified ? 'text-[#1A3626]/70' : 'text-amber-800/70'}`}>
              {store.verified
                ? 'Profil Anda telah tervalidasi. Etalase produk Anda kini dapat diakses publik dan Anda memenuhi syarat mengikuti lelang.'
                : 'Profil Anda sedang dalam tahap peninjauan. Anda akan dapat berjualan dan menawar lelang setelah proses ini selesai.'}
            </p>
          </div>
        </div>
      )}

      {validationMsg && (
        <div className="mb-8 p-5 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-sm font-bold shadow-sm">
          {validationMsg}
        </div>
      )}

      {isPreviewMode && store ? (
        <div className="space-y-8">
          <div className="bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-[#1A3626] mb-1">Pratinjau Profil</h2>
              <p className="text-sm text-[#1A3626]/60 font-medium">Ringkasan identitas usaha yang akan ditampilkan ke publik.</p>
            </div>
            <button type="button" onClick={() => setIsPreviewMode(false)} className="px-6 py-3 bg-[#F4EFE6] text-[#1A3626] border border-[#EAE5D9] hover:bg-amber-600 hover:text-[#F4EFE6] hover:border-amber-600 rounded-full font-bold text-sm tracking-wide transition-all shadow-sm">
              Sunting Profil
            </button>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm">
            <h3 className="font-serif font-bold text-xl text-[#1A3626] mb-6 pb-4 border-b border-[#EAE5D9]">Informasi Dasar</h3>
            <div className="space-y-5 text-sm">
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Nama Usaha:</span> <p className="font-serif text-lg font-bold text-[#1A3626]">{preview?.store_name || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Deskripsi:</span> <p className="text-[#1A3626]/70 leading-relaxed font-medium">{preview?.description || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Alamat Logistik:</span> <p className="text-[#1A3626]/70 leading-relaxed font-medium">{preview?.address || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Koordinat GPS:</span> <p className="font-mono text-[#1A3626]/70 bg-[#FAFAF8] border border-[#EAE5D9] px-3 py-1.5 rounded-lg inline-block">{preview?.location_lat || '-'}, {preview?.location_long || '-'}</p></div>
            </div>
          </div>

<<<<<<< HEAD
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
            <h3 className="font-bold text-gray-900 mb-4">Foto Verifikasi</h3>
            <div className="grid grid-cols-1 gap-6">
=======
          <div className="bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm">
            <h3 className="font-serif font-bold text-xl text-[#1A3626] mb-6 pb-4 border-b border-[#EAE5D9]">Dokumen Verifikasi & QRIS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
              <div>
                <p className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-3">Foto Lahan / Usaha</p>
                {preview?.proof_of_land_image ? (
                  <img src={preview.proof_of_land_image} alt="Bukti lahan/usaha" className="w-full h-64 object-cover rounded-2xl border border-[#EAE5D9] shadow-sm" />
                ) : (
                  <div className="h-64 rounded-2xl border-2 border-dashed border-[#EAE5D9] bg-[#FAFAF8] flex items-center justify-center text-sm font-bold text-[#1A3626]/30">Belum ada dokumen</div>
                )}
              </div>
<<<<<<< HEAD
=======
              <div>
                <p className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-3">Barcode QRIS</p>
                {preview?.qris_image ? (
                  <img src={preview.qris_image} alt="QRIS" className="w-full h-64 object-cover rounded-2xl border border-[#EAE5D9] shadow-sm" />
                ) : (
                  <div className="h-64 rounded-2xl border-2 border-dashed border-[#EAE5D9] bg-[#FAFAF8] flex items-center justify-center text-sm font-bold text-[#1A3626]/30">Belum ada QRIS</div>
                )}
              </div>
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm">
            <h3 className="font-serif font-bold text-xl text-[#1A3626] mb-6 pb-4 border-b border-[#EAE5D9]">Finansial & Operasional</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Bank:</span> <p className="font-bold text-[#1A3626]">{preview?.bank_name || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">No. Rekening:</span> <p className="font-mono font-bold text-[#1A3626] tracking-wider">{preview?.account_number || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Atas Nama:</span> <p className="font-bold text-[#1A3626]">{preview?.account_owner || '-'}</p></div>
              <div><span className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Tarif Logistik:</span> <p className="font-serif text-lg font-bold text-amber-600">Rp{Number(preview?.delivery_fee_per_km || 0).toLocaleString('id-ID')} <span className="text-xs text-[#1A3626]/40 font-sans">/ KM</span></p></div>
            </div>

            <div className="mt-8">
              <p className="block text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-3">Jadwal Operasional Logistik</p>
              {previewDeliverySlots.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {previewDeliverySlots.map((slot: string, idx: number) => (
                    <span key={idx} className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] shadow-sm flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-500" /> {slot}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm font-medium text-[#1A3626]/40 bg-[#FAFAF8] border border-[#EAE5D9] px-4 py-3 rounded-xl inline-block">Belum ada jadwal yang ditentukan.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
      <form onSubmit={handleSubmit(handleSaveStore, handleInvalidSubmit)} className="space-y-8">

        {/* 1. Basic Info */}
        <div className={styles.cardSection}>
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">1</span> 
            Identitas Usaha
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Nama Usaha / Kelompok Tani</label>
              <input type="text" className={`${styles.inputCapsule} ${errors.store_name ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Misal: Kelompok Tani Makmur" {...register('store_name')} />
              {errors.store_name && <p className="text-xs font-bold text-red-500 mt-2">{errors.store_name.message}</p>}
            </div>
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Deskripsi Usaha</label>
              <textarea className={`${styles.inputCapsule} min-h-[140px] resize-none`} placeholder="Jelaskan spesialisasi hasil tani atau tangkapan Anda..." {...register('description')} />
            </div>
          </div>
        </div>

        {/* 2. Business Verification */}
        <div className="bg-[#F4EFE6] rounded-[2rem] p-8 md:p-10 border border-[#EAE5D9] shadow-sm">
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">2</span> 
            Dokumentasi Lahan
          </h2>
          <div>
            <label className={styles.inputLabel}>Foto Lahan / Tambak / Fasilitas</label>
            <p className="text-sm font-medium text-[#1A3626]/60 mb-6 max-w-2xl">Unggah foto yang merepresentasikan kapasitas produksi Anda. Ini akan ditampilkan sebagai *banner* utama profil Anda.</p>
            <div className={styles.uploadDropZone}>
              <input type="file" accept="image/*" onChange={(e) => setProofOfLandImage(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              {proofOfLandImage ? (
                <div className="relative w-full h-64 rounded-2xl overflow-hidden pointer-events-none z-0 border border-[#EAE5D9] shadow-sm">
                  <img src={URL.createObjectURL(proofOfLandImage)} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : preview?.proof_of_land_image ? (
                <div className="relative w-full h-64 rounded-2xl overflow-hidden pointer-events-none z-0 border border-[#EAE5D9] shadow-sm">
                  <img src={preview.proof_of_land_image} alt="Current" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-[#1A3626]/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[#F4EFE6] font-bold tracking-wide">Klik untuk mengganti foto</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none relative z-0 py-8">
                  <div className="w-16 h-16 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-100 transition-all duration-300">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-sm font-bold text-[#1A3626]">Klik atau seret dokumen ke sini</span>
                    <span className="block text-xs font-medium text-[#1A3626]/40">Maksimal ukuran 5MB (JPG/PNG)</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Smart Location */}
        <div className={styles.cardSection}>
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">3</span> 
            Titik Logistik
          </h2>
          <div className="space-y-8">
            <div>
              <label className={styles.inputLabel}>Cari Alamat</label>
              <div className="flex gap-3">
                <input type="text" className={styles.inputCapsule} placeholder="Ketik nama jalan atau daerah..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSearchLocation() } }} />
                <button type="button" onClick={handleSearchLocation} className="px-6 py-3 bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 rounded-xl font-bold transition-colors shadow-sm" disabled={isSearching}>
                  {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className="mt-3 border border-[#EAE5D9] rounded-2xl max-h-60 overflow-y-auto bg-white shadow-xl relative z-10 p-2">
                  {searchResults.map((res, idx) => (
                    <div key={idx} className="p-4 hover:bg-[#FAFAF8] rounded-xl cursor-pointer text-sm font-medium text-[#1A3626] transition-colors flex items-start gap-3"
                      onClick={() => handleSelectSearchResult(res)}>
                      <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      {res.display_name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#FAFAF8] p-6 rounded-2xl border border-[#EAE5D9]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <label className="text-sm font-bold text-[#1A3626] flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-amber-500" /> Koordinat GPS
                  </label>
                  <p className="text-xs font-medium text-[#1A3626]/50">Geser penanda merah ke lokasi titik muat barang Anda.</p>
                </div>
                <button type="button" onClick={handleGetCurrentLocation} className="px-5 py-2.5 bg-white text-[#1A3626] border border-[#EAE5D9] hover:border-amber-400 rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-sm">
                  <MapPin className="w-4 h-4 text-amber-500" /> Lacak Otomatis
                </button>
              </div>
              
              <div className="rounded-xl overflow-hidden shadow-sm border border-[#EAE5D9] bg-white p-1">
                <MapPicker lat={lat} lng={lng} onChange={(newLat, newLng) => {
                  setValue('location_lat', newLat, { shouldDirty: true })
                  setValue('location_long', newLng, { shouldDirty: true })
                }} />
              </div>
              {(errors.location_lat || errors.location_long) && <p className="text-xs font-bold text-red-500 mt-3">Pin lokasi wajib ditentukan pada peta.</p>}
            </div>

            <div>
              <label className={styles.inputLabel}>Detail Alamat</label>
              <textarea className={`${styles.inputCapsule} min-h-[120px] resize-none ${errors.address ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Deskripsi spesifik lokasi (Contoh: Dekat balai desa, pagar hijau)..." {...register('address')} />
              {errors.address && <p className="text-xs font-bold text-red-500 mt-2">{errors.address.message}</p>}
            </div>
          </div>
        </div>

        {/* 4. Payment */}
        <div className={styles.paymentSection}>
<<<<<<< HEAD
          <h2 className="text-lg font-bold mb-6 text-slate-800">4. Masukkan Rekening</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={styles.inputLabel}>Nama Bank / E-Wallet <span className="text-red-500">*</span></label>
              <select className={styles.inputCapsule} value={bankName} onChange={(e) => setBankName(e.target.value)}>
                <option value="" disabled>Pilih Bank / E-Wallet</option>
                <optgroup label="Bank Transfer">
                  <option value="BCA">BCA (Bank Central Asia)</option>
                  <option value="MANDIRI">MANDIRI</option>
                  <option value="BRI">BRI (Bank Rakyat Indonesia)</option>
                  <option value="BNI">BNI (Bank Negara Indonesia)</option>
                  <option value="BSI">BSI (Bank Syariah Indonesia)</option>
                  <option value="CIMB">CIMB Niaga</option>
                  <option value="PERMATA">Permata Bank</option>
                  <option value="DANAMON">Bank Danamon</option>
                  <option value="BNC">Bank Neo Commerce (BNC)</option>
                  <option value="SAHABAT_SAMPOERNA">Bank Sahabat Sampoerna</option>
                </optgroup>
                <optgroup label="E-Wallet">
                  <option value="GOPAY">GoPay</option>
                  <option value="OVO">OVO</option>
                  <option value="DANA">DANA</option>
                  <option value="LINKAJA">LinkAja</option>
                  <option value="SHOPEEPAY">ShopeePay</option>
                </optgroup>
              </select>
=======
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">4</span> 
            Keuangan & Pembayaran
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className={styles.inputLabel}>Instansi Bank <span className="text-amber-500">*</span></label>
              <input type="text" className={styles.inputCapsule} placeholder="Misal: Bank Mandiri" value={bankName} onChange={(e) => setBankName(e.target.value)} />
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
            </div>
            <div>
              <label className={styles.inputLabel}>Nomor Rekening <span className="text-amber-500">*</span></label>
              <input type="text" className={`${styles.inputCapsule} font-mono`} placeholder="1234567890" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className={styles.inputLabel}>Nama Valid Pemilik Rekening <span className="text-amber-500">*</span></label>
              <input type="text" className={styles.inputCapsule} placeholder="Sesuai yang tertera pada buku tabungan" value={accountOwner} onChange={(e) => setAccountOwner(e.target.value)} />
            </div>
<<<<<<< HEAD
=======
            
            <div className="md:col-span-2 mt-4 pt-8 border-t border-[#EAE5D9]">
              <label className={styles.inputLabel}>Dokumen QRIS (Opsional)</label>
              <p className="text-sm font-medium text-[#1A3626]/60 mb-6">Fasilitasi pembayaran digital E-Wallet untuk pesanan tertentu.</p>
              <div className={styles.uploadDropZone}>
                <input type="file" accept="image/*" onChange={(e) => setQrisImage(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                {qrisImage ? (
                  <div className="relative w-full h-64 rounded-2xl overflow-hidden pointer-events-none z-0 border border-[#EAE5D9] shadow-sm">
                    <img src={URL.createObjectURL(qrisImage)} alt="Preview QRIS" className="w-full h-full object-cover" />
                  </div>
                ) : preview?.qris_image ? (
                  <div className="relative w-full h-64 rounded-2xl overflow-hidden pointer-events-none z-0 border border-[#EAE5D9] shadow-sm">
                    <img src={preview.qris_image} alt="Current QRIS" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-[#1A3626]/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[#F4EFE6] font-bold tracking-wide">Klik untuk mengganti QRIS</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none relative z-0 py-8">
                    <div className="w-16 h-16 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-white group-hover:border-amber-200 transition-all duration-300">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <span className="block text-sm font-bold text-[#1A3626]">Klik atau seret gambar QRIS</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
          </div>
        </div>

        {/* 5. Logistics */}
        <div className={styles.cardSection}>
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">5</span> 
            Pengiriman Logistik
          </h2>
          <div className="space-y-8">
            <div className="bg-[#FAFAF8] p-6 rounded-2xl border border-[#EAE5D9]">
              <label className={styles.inputLabel}>Tarif Logistik per Kilometer (Rp)</label>
              <div className="flex items-center gap-4 mt-3">
                <span className="font-serif font-bold text-2xl text-[#1A3626]">Rp</span>
                <input type="number" className={`${styles.inputCapsule} max-w-[200px] font-mono text-xl`} placeholder="5000"
                  value={deliveryFeePerKm} onChange={(e) => setDeliveryFeePerKm(e.target.value)} min="0" />
              </div>
              <p className="text-xs font-medium text-[#1A3626]/50 mt-3">Isi <span className="font-bold text-amber-600">0</span> jika biaya logistik gratis.</p>
            </div>

            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-[#EAE5D9] pb-6">
                <div>
                  <label className={`${styles.inputLabel} mb-1`}>Waktu Operasional</label>
                  <p className="text-sm font-medium text-[#1A3626]/60">Jam operasional untuk pemuatan dan pengiriman komoditas.</p>
                </div>
                <button type="button" onClick={handleAddSlot} className="px-5 py-2.5 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] hover:border-amber-400 hover:text-amber-600 rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-sm shrink-0">
                  <Plus className="w-4 h-4" /> Tambah Sesi
                </button>
              </div>
              
              <div className="space-y-4">
                {(Array.isArray(deliveryTimeSlots) ? deliveryTimeSlots : ['']).map((slot, idx) => {
                  const [start = '', end = ''] = slot.includes(' - ') ? slot.split(' - ') : ['', '']
                  return (
                    <div key={idx} className={styles.timeSlotRow}>
                      <input type="time" className={`${styles.inputCapsule} max-w-[140px] font-mono font-bold text-center`} value={start}
                        onChange={(e) => handleSlotChange(idx, `${e.target.value} - ${end}`)} />
                      <span className="text-[#1A3626]/40 font-bold uppercase text-[10px] tracking-widest px-2">s/d</span>
                      <input type="time" className={`${styles.inputCapsule} max-w-[140px] font-mono font-bold text-center`} value={end}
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
          <button type="submit" className="px-10 py-4 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold tracking-wide hover:bg-amber-600 transition-all shadow-lg flex items-center gap-2" disabled={isSaving || (!hasChanges && !store)}>
            {isSaving && <Loader2 className="w-5 h-5 animate-spin" />}
            {store ? 'Simpan Pembaruan Profil' : 'Daftarkan Profil Produsen'}
          </button>
        </div>

      </form>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-[200] p-4 rounded-xl border font-bold text-sm shadow-xl flex items-center gap-3 animate-slideUp ${toast.type === 'success' ? 'bg-[#1A3626] border-[#2A4A38] text-[#F4EFE6]' : 'bg-red-50 border-red-200 text-red-600'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

function Clock(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
}

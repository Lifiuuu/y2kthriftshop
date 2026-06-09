'use client'

import { User as UserIcon, MapPin, Loader2, Search, Trash2, CheckCircle2, Plus, X, ArrowLeft } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useProfil } from './useProfil'

const MapPicker = dynamic(() => import('@/components/MapPicker'), {
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-[#F4EFE6] rounded-xl animate-pulse flex items-center justify-center text-[#1A3626]/40 border border-[#EAE5D9]">Memuat Peta...</div>,
})

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  cardSection: 'bg-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-[#EAE5D9]',
  inputCapsule: 'w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium placeholder:text-[#1A3626]/30 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none',
  inputLabel: 'block mb-2 text-sm font-bold text-[#1A3626]/70 uppercase tracking-widest',
  stickyBar: 'sticky bottom-0 bg-white/90 backdrop-blur-md p-6 border-t border-[#EAE5D9] shadow-[0_-10px_30px_rgba(0,0,0,0.03)] flex justify-end gap-4 rounded-t-[2rem] z-20',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CustomerProfilePage() {
  const {
    isLoading, isSaving, toast,
    register, handleSubmit, errors, isDirty, onSubmitProfil,
    
    // Alamat
    addresses, isAddingAddress, setIsAddingAddress, openAddAddress,
    handleSaveAddress, isSavingAddress,
    setAddressAsDefault, deleteAddress,
    
    // Map states
    newLabel, setNewLabel, newFullAddress, setNewFullAddress,
    newLat, newLng, handleMapChange,
    searchQuery, setSearchQuery, searchResults, isSearching,
    handleSearchLocation, handleSelectSearchResult, handleGetCurrentLocation
  } = useProfil()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  return (
    <div className="pb-12 font-sans">
      {/* ── Back Button ── */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard" className="p-2.5 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </Link>
        <span className="font-bold text-[#1A3626]/70 text-sm tracking-wide">Kembali ke Beranda</span>
      </div>

      {/* ── Banner Atas ── */}
      <div className="mb-10 p-8 rounded-[2rem] bg-[#1A3626] border border-[#2A4A38] text-[#F4EFE6] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold flex items-center gap-3 mb-3 !text-[#F4EFE6]">
            <UserIcon className="w-8 h-8 text-amber-500" /> Profil Pengguna
          </h1>
          <p className="text-[#F4EFE6]/70 max-w-2xl font-medium">
            Kelola identitas pribadi dan daftar alamat pengiriman Anda untuk mempermudah proses pemesanan.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmitProfil)} className="space-y-8">
        {/* 1. Basic Info */}
        <div className={styles.cardSection}>
          <h2 className="text-2xl font-serif font-bold mb-8 text-[#1A3626] flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">1</span> 
            Informasi Pribadi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Nama Lengkap <span className="text-amber-500">*</span></label>
              <input type="text" className={`${styles.inputCapsule} ${errors.full_name ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Misal: Budi Santoso" {...register('full_name')} />
              {errors.full_name && <p className="text-xs font-bold text-red-500 mt-2">{errors.full_name.message}</p>}
            </div>
            <div className="md:col-span-1">
              <label className={styles.inputLabel}>Nomor Telepon (WhatsApp)</label>
              <input type="tel" className={`${styles.inputCapsule} ${errors.phone ? 'border-red-500 ring-red-500/10' : ''}`} placeholder="Misal: 081234567890" {...register('phone')} />
              {errors.phone && <p className="text-xs font-bold text-red-500 mt-2">{errors.phone.message}</p>}
            </div>
          </div>
        </div>

        {/* 2. Addresses */}
        <div className={styles.cardSection}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <h2 className="text-2xl font-serif font-bold text-[#1A3626] flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#1A3626] text-[#F4EFE6] flex items-center justify-center text-sm">2</span> 
              Daftar Alamat Pengiriman
            </h2>
            {!isAddingAddress && (
              <button type="button" onClick={openAddAddress} className="px-5 py-2.5 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] hover:border-amber-400 hover:text-amber-600 rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-sm shrink-0">
                <Plus className="w-4 h-4" /> Tambah Alamat Baru
              </button>
            )}
          </div>

          {isAddingAddress ? (
            <div className="space-y-8 bg-[#F4EFE6] rounded-[1.5rem] p-6 border border-[#EAE5D9]">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-[#1A3626] text-lg">Tambah Alamat</h3>
                <button type="button" onClick={() => setIsAddingAddress(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X className="w-5 h-5 text-[#1A3626]/50" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className={styles.inputLabel}>Label Alamat <span className="text-amber-500">*</span></label>
                  <input type="text" className={styles.inputCapsule} placeholder="Rumah, Kantor, dll" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
                </div>

                <div>
                  <label className={styles.inputLabel}>Cari Alamat pada Peta</label>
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

                <div className="bg-[#FAFAF8] p-4 rounded-2xl border border-[#EAE5D9]">
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-sm font-bold text-[#1A3626] flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-amber-500" /> Koordinat GPS
                    </label>
                    <button type="button" onClick={handleGetCurrentLocation} className="px-4 py-2 bg-white text-[#1A3626] border border-[#EAE5D9] hover:border-amber-400 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" /> Lacak Otomatis
                    </button>
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-sm border border-[#EAE5D9] bg-white p-1">
                    <MapPicker lat={newLat} lng={newLng} onChange={handleMapChange} />
                  </div>
                </div>

                <div>
                  <label className={styles.inputLabel}>Detail Alamat Lengkap <span className="text-amber-500">*</span></label>
                  <textarea className={`${styles.inputCapsule} min-h-[120px] resize-none`} placeholder="Detail alamat lengkap (Contoh: Dekat Indomaret, pagar warna putih)..." 
                    value={newFullAddress} onChange={(e) => setNewFullAddress(e.target.value)} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#EAE5D9]">
                <button type="button" onClick={() => setIsAddingAddress(false)} className="px-6 py-3 bg-white text-[#1A3626] border border-[#EAE5D9] hover:bg-[#F4EFE6] rounded-xl font-bold transition-colors">
                  Batal
                </button>
                <button type="button" onClick={handleSaveAddress} disabled={isSavingAddress} className="px-6 py-3 bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 rounded-xl font-bold transition-colors flex items-center gap-2 shadow-sm">
                  {isSavingAddress ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Simpan Alamat'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {addresses.length === 0 ? (
                <div className="text-center py-10 bg-[#FAFAF8] border border-[#EAE5D9] border-dashed rounded-2xl">
                  <MapPin className="w-10 h-10 text-[#1A3626]/30 mx-auto mb-3" />
                  <p className="text-[#1A3626]/60 font-medium">Belum ada alamat pengiriman yang disimpan.</p>
                </div>
              ) : (
                addresses.map((addr) => (
                  <div key={addr.id} className={`p-5 rounded-2xl border transition-all ${addr.is_default ? 'bg-amber-50/50 border-amber-300 shadow-sm' : 'bg-white border-[#EAE5D9] hover:border-amber-200'}`}>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-[#1A3626] text-lg">{addr.label}</span>
                          {addr.is_default && (
                            <span className="bg-amber-100 text-amber-700 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Utama
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-[#1A3626]/70 max-w-2xl">{addr.full_address}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!addr.is_default && (
                          <button type="button" onClick={() => setAddressAsDefault(addr.id)} className="px-4 py-2 text-xs font-bold text-[#1A3626] bg-[#FAFAF8] hover:bg-amber-100 border border-[#EAE5D9] hover:border-amber-300 hover:text-amber-700 rounded-lg transition-colors">
                            Jadikan Utama
                          </button>
                        )}
                        <button type="button" onClick={() => deleteAddress(addr.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Hapus Alamat">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className={styles.stickyBar}>
          <button type="submit" className="px-10 py-4 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold tracking-wide hover:bg-amber-600 transition-all shadow-lg flex items-center gap-2" disabled={isSaving || !isDirty}>
            {isSaving && <Loader2 className="w-5 h-5 animate-spin" />}
            Simpan Pembaruan Profil
          </button>
        </div>

      </form>

      {toast && (
        <div className={`fixed bottom-6 right-6 z-[200] p-4 rounded-xl border font-bold text-sm shadow-xl flex items-center gap-3 animate-slideUp ${toast.type === 'success' ? 'bg-[#1A3626] border-[#2A4A38] text-[#F4EFE6]' : 'bg-red-50 border-red-200 text-red-600'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

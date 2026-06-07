'use client'

import { PackagePlus, Edit2, Trash2, Loader2, Search, X, Image as ImageIcon } from 'lucide-react'
import { useSupplierProduk } from './useSupplierProduk'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  unverifiedBanner: 'bg-white rounded-[2rem] border border-amber-200 shadow-sm flex flex-col items-center justify-center py-20 text-center px-4',
  productCard: 'group flex flex-col bg-white rounded-3xl overflow-hidden border border-[#EAE5D9] shadow-sm hover:shadow-xl hover:border-amber-200 transition-all duration-300 hover:-translate-y-1',
  imageWrapper: 'relative pb-[75%] bg-[#F4EFE6] overflow-hidden border-b border-[#EAE5D9]',
  productImg: 'absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500',
  imageFallback: 'absolute inset-0 flex items-center justify-center bg-[#F4EFE6]',
  uploadZone: 'mt-2 flex justify-center rounded-2xl border-2 border-dashed border-[#EAE5D9] px-6 py-8 hover:bg-[#FAFAF8] hover:border-amber-400 transition-colors bg-white',
  uploadLabel: 'relative cursor-pointer rounded-md bg-transparent font-bold text-amber-600 focus-within:outline-none hover:text-amber-700',
  deleteIconWrap: 'w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-100',
  modalBox: 'modal max-h-[90vh] overflow-y-auto w-full max-w-lg bg-white rounded-[2rem] border border-[#EAE5D9] p-8 shadow-2xl',
  modalFooter: 'pt-6 mt-6 flex justify-end gap-3 border-t border-[#EAE5D9]',
  inputCapsule: 'w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium placeholder:text-[#1A3626]/30 focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none',
  inputLabel: 'block mb-2 text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierProductsPage() {
  const {
    products, filteredProducts, categories, units, store, isLoading,
    search, setSearch,
    isModalOpen, editingProduct, isSaving,
    imagePreview, toast,
    deleteConfirmId, setDeleteConfirmId, isDeleting,
    register, handleSubmit, errors,
    openModal, closeModal, onImageChange, onSubmit, handleDelete,
  } = useSupplierProduk()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  if (!store || !store.verified) {
    return (
      <div className={styles.unverifiedBanner}>
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6 border border-amber-100">
          <PackagePlus className="w-8 h-8 text-amber-600" />
        </div>
        <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Akses Belum Tersedia</h3>
        <p className="mt-3 text-[#1A3626]/60 max-w-md font-medium text-sm leading-relaxed">Profil usaha Anda harus terverifikasi sebelum dapat mendaftarkan komoditas ke katalog publik.</p>
      </div>
    )
  }

  return (
    <div className="font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Katalog Komoditas</h1>
          <p className="text-[#1A3626]/60 mt-2 font-medium">Kelola daftar hasil panen, ternak, atau tangkapan Anda.</p>
        </div>
        <button onClick={() => openModal()} className="px-6 py-3 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold shadow-md hover:bg-amber-600 transition-all flex items-center gap-2 text-sm tracking-wide">
          <PackagePlus className="w-5 h-5" /> Tambah Komoditas
        </button>
      </div>

      <div className="bg-white rounded-[2rem] p-6 mb-8 border border-[#EAE5D9] shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A3626]/40 w-5 h-5 pointer-events-none" />
          <input type="text" placeholder="Cari nama komoditas..." className={`${styles.inputCapsule} pl-12`}
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm p-16 text-center flex flex-col items-center">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <PackagePlus className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Etalase Kosong</h3>
          <p className="mt-3 mb-8 text-[#1A3626]/60 font-medium">Mulai daftarkan hasil bumi Anda agar dapat ditemukan oleh mitra dan pembeli.</p>
          <button onClick={() => openModal()} className="px-8 py-3 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-bold rounded-full hover:border-amber-400 hover:text-amber-600 transition-colors shadow-sm">
            Tambah Komoditas Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div key={product.id} className={styles.productCard}>
              <div className={styles.imageWrapper}>
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} className={styles.productImg} />
                  : <div className={styles.imageFallback}><ImageIcon className="w-8 h-8 opacity-20 text-[#1A3626]" /></div>}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase shadow-sm backdrop-blur-md border ${product.is_active ? 'bg-[#1A3626]/90 text-[#F4EFE6] border-[#1A3626]' : 'bg-[#FAFAF8]/90 text-[#1A3626]/50 border-[#EAE5D9]'}`}>
                    {product.is_active ? 'TERSEDIA' : 'HABIS'}
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col bg-[#FAFAF8]">
                <span className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">{product.category}</span>
                <h3 className="font-serif font-bold text-[#1A3626] text-xl leading-snug mb-3 line-clamp-2">{product.name}</h3>
                <div className="mt-auto">
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <p className="text-amber-600 font-serif font-bold text-2xl tracking-tight leading-none mb-1">
                        Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                      </p>
                      <span className="text-xs text-[#1A3626]/50 font-medium">per {product.unit}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-widest text-[#1A3626]/40 font-bold mb-1">Sisa Stok</p>
                      <p className="text-sm font-bold text-[#1A3626] bg-white border border-[#EAE5D9] px-2.5 py-1 rounded-lg inline-block shadow-sm">{product.stock}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => openModal(product)} className="flex-1 py-3 rounded-xl bg-white border border-[#EAE5D9] hover:border-amber-400 text-[#1A3626] font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm">
                      <Edit2 className="w-4 h-4" /> Sunting
                    </button>
                    <button onClick={() => setDeleteConfirmId(product.id)} className="flex-1 py-3 rounded-xl bg-white border border-red-100 hover:border-red-300 hover:bg-red-50 text-red-600 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm">
                      <Trash2 className="w-4 h-4" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={styles.modalBox}>
            <div className="flex justify-between items-center mb-8 border-b border-[#EAE5D9] pb-6">
              <h2 className="text-2xl font-serif font-bold text-[#1A3626]">{editingProduct ? 'Sunting Komoditas' : 'Tambah Komoditas'}</h2>
              <button onClick={closeModal} className="p-2 text-[#1A3626]/40 hover:bg-[#F4EFE6] rounded-full transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Image Upload */}
              <div>
                <label className={styles.inputLabel}>Foto Komoditas</label>
                <div className={styles.uploadZone}>
                  <div className="text-center">
                    {imagePreview
                      ? <div className="mb-4 relative inline-block"><img src={imagePreview} className="max-h-48 rounded-xl object-contain border border-[#EAE5D9] shadow-sm" alt="Preview" /></div>
                      : <div className="w-16 h-16 mx-auto bg-[#F4EFE6] rounded-full flex items-center justify-center mb-4"><ImageIcon className="h-8 w-8 text-amber-600" aria-hidden="true" /></div>}
                    <div className="mt-4 flex text-sm justify-center">
                      <label className={styles.uploadLabel}>
                        <span className="bg-[#1A3626] text-[#F4EFE6] px-4 py-2 rounded-full shadow-sm hover:bg-amber-600 transition-colors">Pilih Foto</span>
                        <input type="file" className="sr-only" accept="image/*" onChange={onImageChange} />
                      </label>
                    </div>
                    <p className="text-xs text-[#1A3626]/40 mt-3 font-medium">Format JPG/PNG, Maksimal 2MB</p>
                  </div>
                </div>
              </div>

              <div>
                <label className={styles.inputLabel}>Nama Komoditas <span className="text-red-500">*</span></label>
                <input type="text" className={`${styles.inputCapsule} ${errors.name ? 'border-red-500' : ''}`} placeholder="Misal: Tomat Ceri Organik" {...register('name')} />
                {errors.name && <p className="text-xs font-bold text-red-500 mt-2">{errors.name.message}</p>}
              </div>
              
              <div>
                <label className={styles.inputLabel}>Deskripsi Detail (Opsional)</label>
                <textarea className={`${styles.inputCapsule} min-h-[100px] resize-none`} placeholder="Jelaskan kualitas, ukuran, masa panen, atau keunggulan komoditas Anda..." {...register('description')} />
                {errors.description && <p className="text-xs font-bold text-red-500 mt-2">{errors.description.message}</p>}
              </div>

              <div>
                <label className={styles.inputLabel}>Kategori <span className="text-red-500">*</span></label>
                <select className={`${styles.inputCapsule} ${errors.category ? 'border-red-500' : ''}`} {...register('category')}>
                  <option value="">-- Pilih Jenis Komoditas --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
                {errors.category && <p className="text-xs font-bold text-red-500 mt-2">{errors.category.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={styles.inputLabel}>Harga Jual (Rp) <span className="text-red-500">*</span></label>
                  <input type="number" className={`${styles.inputCapsule} font-mono font-bold ${errors.price ? 'border-red-500' : ''}`} placeholder="0" {...register('price', { valueAsNumber: true })} />
                  {errors.price && <p className="text-xs font-bold text-red-500 mt-2">{errors.price.message}</p>}
                </div>
                <div>
                  <label className={styles.inputLabel}>Satuan <span className="text-red-500">*</span></label>
                  <select className={`${styles.inputCapsule} ${errors.unit ? 'border-red-500' : ''}`} {...register('unit')}>
                    {units.map(u => (
                      <option key={u.id} value={u.symbol}>{u.name} ({u.symbol})</option>
                    ))}
                  </select>
                  {errors.unit && <p className="text-xs font-bold text-red-500 mt-2">{errors.unit.message}</p>}
                </div>
              </div>

              <div>
                <label className={styles.inputLabel}>Stok Tersedia <span className="text-red-500">*</span></label>
                <input type="number" className={`${styles.inputCapsule} font-mono font-bold ${errors.stock ? 'border-red-500' : ''}`} placeholder="0" {...register('stock', { valueAsNumber: true })} />
                {errors.stock && <p className="text-xs font-bold text-red-500 mt-2">{errors.stock.message}</p>}
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={closeModal} className="px-6 py-3 rounded-full font-bold text-[#1A3626] bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] transition-colors">Batal</button>
                <button type="submit" className="px-8 py-3 rounded-full font-bold text-[#F4EFE6] bg-[#1A3626] hover:bg-amber-600 transition-colors shadow-md flex items-center gap-2" disabled={isSaving}>
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />} {editingProduct ? 'Simpan Perubahan' : 'Tambahkan ke Katalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] border border-[#EAE5D9] p-8 max-w-sm w-full text-center shadow-2xl">
            <div className={styles.deleteIconWrap}><Trash2 className="w-8 h-8" /></div>
            <h3 className="text-2xl font-serif font-bold text-[#1A3626] mb-3">Hapus Komoditas?</h3>
            <p className="text-[#1A3626]/60 font-medium text-sm mb-8 leading-relaxed">Komoditas ini akan dihapus secara permanen dari etalase Anda. Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex flex-col gap-3">
              <button onClick={handleDelete} className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full shadow-md transition-colors flex justify-center items-center gap-2" disabled={isDeleting}>
                {isDeleting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Ya, Hapus Permanen'}
              </button>
              <button onClick={() => setDeleteConfirmId(null)} className="w-full py-3.5 bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-bold rounded-full hover:bg-[#F4EFE6] transition-colors" disabled={isDeleting}>
                Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 z-[200] p-4 rounded-xl border font-bold text-sm shadow-xl flex items-center gap-3 animate-slideUp ${toast.type === 'success' ? 'bg-[#1A3626] border-[#2A4A38] text-[#F4EFE6]' : 'bg-red-50 border-red-200 text-red-600'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

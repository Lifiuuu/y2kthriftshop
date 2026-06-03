'use client'

import { PackagePlus, Edit2, Trash2, Loader2, Search, X, Image as ImageIcon } from 'lucide-react'
import { useSupplierProduk } from './useSupplierProduk'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  unverifiedBanner: 'empty-state bg-white rounded-3xl border border-amber-200 shadow-sm',
  productCard: 'group flex flex-col bg-white/70 backdrop-blur-md rounded-3xl overflow-hidden border border-white/40 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(10,77,38,0.08)] transition-all duration-300 hover:-translate-y-1',
  imageWrapper: 'relative pb-[75%] bg-slate-100 overflow-hidden',
  productImg: 'absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500',
  imageFallback: 'absolute inset-0 flex items-center justify-center bg-slate-100 skeleton',
  uploadZone: 'mt-2 flex justify-center rounded-2xl border-2 border-dashed border-emerald-200 px-6 py-8 hover:bg-emerald-50/50 transition-colors bg-slate-50/50',
  uploadLabel: 'relative cursor-pointer rounded-md bg-transparent font-semibold text-emerald-600 focus-within:outline-none hover:text-emerald-700',
  deleteIconWrap: 'w-16 h-16 rounded-3xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4',
  modalBox: 'modal max-h-[90vh] overflow-y-auto w-full max-w-lg bg-white/95 backdrop-blur-xl border border-white/50',
  modalFooter: 'pt-6 mt-6 flex justify-end gap-3',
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

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!store || !store.verified) {
    return (
      <div className={styles.unverifiedBanner}>
        <div className="text-amber-500 mb-4"><PackagePlus className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Toko Belum Terverifikasi</h3>
        <p className="mt-2 text-gray-500 max-w-md">Anda harus melengkapi profil toko dan menunggu verifikasi admin sebelum dapat menambahkan produk.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Katalog Produk</h1>
          <p className="text-gray-500 mt-1 text-sm">Kelola daftar hasil panen atau ternak Anda.</p>
        </div>
        <button onClick={() => openModal()} className="btn btn-primary">
          <PackagePlus className="w-5 h-5" /> Tambah Produk
        </button>
      </div>

      <div className="card p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input type="text" placeholder="Cari produk..." className="input !pl-11"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">📦</div>
          <h3 className="text-lg font-bold">Belum ada produk</h3>
          <p className="mt-2 mb-4">Mulai tambahkan hasil bumi Anda untuk dijual.</p>
          <button onClick={() => openModal()} className="btn btn-outline">Tambah Produk Pertama</button>
        </div>
      ) : (
        <div className="grid-products">
          {filteredProducts.map(product => (
            <div key={product.id} className={styles.productCard}>
              <div className={styles.imageWrapper}>
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} className={styles.productImg} />
                  : <div className={styles.imageFallback}><ImageIcon className="w-8 h-8 opacity-20 text-slate-400 mix-blend-multiply" /></div>}
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md border ${product.is_active ? 'bg-emerald-500/90 text-white border-emerald-400' : 'bg-slate-500/90 text-white border-slate-400'}`}>
                    {product.is_active ? '● AKTIF' : '● HABIS'}
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col bg-gradient-to-b from-transparent to-white/50">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1">{product.category}</span>
                <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2 line-clamp-2">{product.name}</h3>
                <div className="mt-auto">
                  <div className="flex justify-between items-end mb-5">
                    <div>
                      <p className="text-amber-500 font-extrabold text-xl tracking-tight">
                        Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                        <span className="text-sm text-gray-500 font-medium ml-1">/ {product.unit}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 mb-0.5">Sisa Stok</p>
                      <p className="text-sm font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg inline-block">{product.stock}</p>
                    </div>
                  </div>
                  {/* Bottom Button Split Utility Tray */}
                  <div className="flex gap-2">
                    <button onClick={() => openModal(product)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                    <button onClick={() => setDeleteConfirmId(product.id)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 font-semibold text-sm transition-colors flex items-center justify-center gap-2">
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
        <div className="modal-overlay">
          <div className={styles.modalBox}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingProduct ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <button onClick={closeModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="input-label">Foto Produk</label>
                <div className={styles.uploadZone}>
                  <div className="text-center">
                    {imagePreview
                      ? <div className="mb-4 relative inline-block"><img src={imagePreview} className="max-h-40 rounded-lg object-contain" alt="Preview" /></div>
                      : <ImageIcon className="mx-auto h-12 w-12 text-gray-300" aria-hidden="true" />}
                    <div className="mt-4 flex text-sm leading-6 text-gray-600 justify-center">
                      <label className={styles.uploadLabel}>
                        <span>Upload file gambar</span>
                        <input type="file" className="sr-only" accept="image/*" onChange={onImageChange} />
                      </label>
                    </div>
                    <p className="text-xs leading-5 text-gray-500">PNG, JPG up to 2MB</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="input-label">Nama Produk</label>
                <input type="text" className={`input ${errors.name ? 'error' : ''}`} placeholder="Misal: Tomat Ceri Organik" {...register('name')} />
                {errors.name && <p className="input-error">{errors.name.message}</p>}
              </div>
              
              <div>
                <label className="input-label">Deskripsi Produk (Opsional)</label>
                <textarea className="input min-h-[80px]" placeholder="Deskripsikan kualitas, ukuran, atau informasi tambahan produk..." {...register('description')} />
                {errors.description && <p className="input-error">{errors.description.message}</p>}
              </div>

              <div>
                <label className="input-label">Kategori</label>
                <select className={`input ${errors.category ? 'error' : ''}`} {...register('category')}>
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
                {errors.category && <p className="input-error">{errors.category.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Harga per Satuan (Rp)</label>
                  <input type="number" className={`input ${errors.price ? 'error' : ''}`} {...register('price', { valueAsNumber: true })} />
                  {errors.price && <p className="input-error">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="input-label">Satuan</label>
                  <select className={`input ${errors.unit ? 'error' : ''}`} {...register('unit')}>
                    {units.map(u => (
                      <option key={u.id} value={u.symbol}>{u.name} ({u.symbol})</option>
                    ))}
                  </select>
                  {errors.unit && <p className="input-error">{errors.unit.message}</p>}
                </div>
              </div>

              <div>
                <label className="input-label">Stok Tersedia</label>
                <input type="number" className={`input ${errors.stock ? 'error' : ''}`} {...register('stock', { valueAsNumber: true })} />
                {errors.stock && <p className="input-error">{errors.stock.message}</p>}
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={closeModal} className="btn btn-ghost">Batal</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />} Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal max-w-sm text-center">
            <div className={styles.deleteIconWrap}><Trash2 className="w-6 h-6" /></div>
            <h3 className="text-lg font-bold mb-2">Hapus Produk?</h3>
            <p className="text-gray-500 text-sm mb-6">Tindakan ini tidak dapat dibatalkan. Produk akan dihapus dari katalog Anda.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 btn btn-ghost" disabled={isDeleting}>Batal</button>
              <button onClick={handleDelete} className="flex-1 btn btn-danger" disabled={isDeleting}>
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>{toast.msg}</div>}
    </div>
  )
}

'use client'

import { PackagePlus, Edit2, Trash2, Loader2, Search, X, Image as ImageIcon } from 'lucide-react'
import { useSupplierProduk } from './useSupplierProduk'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  unverifiedBanner: 'empty-state bg-white rounded-xl border border-amber-200',
  productCard: 'product-card flex flex-col',
  imageWrapper: 'relative pb-[75%] bg-gray-100 overflow-hidden',
  productImg: 'absolute inset-0 w-full h-full object-cover',
  imageFallback: 'absolute inset-0 flex items-center justify-center text-gray-400',
  uploadZone: 'mt-2 flex justify-center rounded-xl border border-dashed border-gray-300 px-6 py-8',
  uploadLabel: 'relative cursor-pointer rounded-md bg-white font-semibold text-[var(--green-nature)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--green-nature)] hover:text-[var(--green-mid)]',
  deleteIconWrap: 'w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4',
  modalBox: 'modal max-h-[90vh] overflow-y-auto w-full max-w-lg',
  modalFooter: 'pt-4 border-t mt-6 flex justify-end gap-3',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierProductsPage() {
  const {
    products, filteredProducts, store, isLoading,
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Cari produk..." className="input pl-10"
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
                  : <div className={styles.imageFallback}><ImageIcon className="w-8 h-8 opacity-50" /></div>}
                <div className="absolute top-2 right-2">
                  <span className={`badge ${product.is_active ? 'badge-green' : 'badge-gray'}`}>
                    {product.is_active ? 'Aktif' : 'Habis'}
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-gray-500 uppercase mb-1">{product.category}</span>
                <h3 className="font-bold text-gray-900 text-lg leading-tight mb-2 line-clamp-2">{product.name}</h3>
                <div className="mt-auto">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-[var(--amber-sun)] font-bold text-lg">Rp{product.price.toLocaleString('id-ID')}</p>
                      <p className="text-xs text-gray-500">per {product.unit}</p>
                    </div>
                    <div className="text-right"><p className="text-sm font-semibold text-gray-700">Sisa: {product.stock}</p></div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button onClick={() => openModal(product)} className="flex-1 btn btn-ghost btn-sm text-gray-600">
                      <Edit2 className="w-4 h-4 mr-1" /> Edit
                    </button>
                    <button onClick={() => setDeleteConfirmId(product.id)} className="flex-1 btn btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 border-transparent hover:border-red-200">
                      <Trash2 className="w-4 h-4 mr-1" /> Hapus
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
                <label className="input-label">Kategori</label>
                <select className={`input ${errors.category ? 'error' : ''}`} {...register('category')}>
                  <option value="">-- Pilih Kategori --</option>
                  <option value="sayur">Sayuran</option>
                  <option value="buah">Buah-buahan</option>
                  <option value="daging">Daging & Unggas</option>
                  <option value="ikan">Ikan & Seafood</option>
                  <option value="produk peternakan">Produk Peternakan (Susu, Telur, dll)</option>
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
                    <option value="kg">Kilogram (kg)</option>
                    <option value="gram">Gram (g)</option>
                    <option value="ikat">Ikat / Sisir</option>
                    <option value="liter">Liter (L)</option>
                    <option value="butir">Butir / Ekor</option>
                    <option value="pcs">Pcs / Kemasan</option>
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

'use client'

import { useState, useEffect } from 'react'
import { api, Product, Store } from '@/lib/api'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { PackagePlus, Edit2, Trash2, Loader2, Search, X, Image as ImageIcon } from 'lucide-react'

const productSchema = z.object({
  name: z.string().min(3, 'Nama produk minimal 3 karakter'),
  category: z.string().min(1, 'Kategori wajib dipilih'),
  price: z.number().min(100, 'Harga minimal Rp100'),
  stock: z.number().min(0, 'Stok tidak boleh negatif'),
  unit: z.string().min(1, 'Satuan wajib diisi (misal: kg, ikat)'),
})

type ProductFormValues = z.infer<typeof productSchema>

export default function SupplierProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [toast, setToast] = useState<{msg: string, type: 'success'|'error'} | null>(null)

  // Delete dialog state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [storeRes, prodRes] = await Promise.all([
        api.stores.my(),
        api.products.supplierList().catch(() => ({ products: [] }))
      ])
      setStore(storeRes.store)
      setProducts(prodRes.products || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openModal = (prod: Product | null = null) => {
    setEditingProduct(prod)
    if (prod) {
      reset({
        name: prod.name,
        category: prod.category,
        price: prod.price,
        stock: prod.stock,
        unit: prod.unit,
      })
      setImagePreview(prod.image_url || null)
    } else {
      reset({ name: '', category: '', price: 0, stock: 0, unit: 'kg' })
      setImagePreview(null)
    }
    setImageFile(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProduct(null)
    setImageFile(null)
    setImagePreview(null)
  }

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const onSubmit = async (data: ProductFormValues) => {
    setIsSaving(true)
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('category', data.category)
    formData.append('price', data.price.toString())
    formData.append('stock', data.stock.toString())
    formData.append('unit', data.unit)
    if (imageFile) {
      formData.append('image', imageFile)
    }

    try {
      if (editingProduct) {
        await api.products.update(editingProduct.id, formData)
        setToast({ msg: 'Produk berhasil diperbarui!', type: 'success' })
      } else {
        await api.products.create(formData)
        setToast({ msg: 'Produk berhasil ditambahkan!', type: 'success' })
      }
      await loadData()
      closeModal()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menyimpan produk', type: 'error' })
    } finally {
      setIsSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirmId) return
    setIsDeleting(true)
    try {
      await api.products.delete(deleteConfirmId)
      setProducts(products.filter(p => p.id !== deleteConfirmId))
      setDeleteConfirmId(null)
      setToast({ msg: 'Produk berhasil dihapus!', type: 'success' })
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menghapus produk', type: 'error' })
    } finally {
      setIsDeleting(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  if (!store || !store.verified) {
    return (
      <div className="empty-state bg-white rounded-xl border border-amber-200">
        <div className="text-amber-500 mb-4"><PackagePlus className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Toko Belum Terverifikasi</h3>
        <p className="mt-2 text-gray-500 max-w-md">
          Anda harus melengkapi profil toko dan menunggu verifikasi admin sebelum dapat menambahkan produk.
        </p>
      </div>
    )
  }

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Katalog Produk</h1>
          <p className="text-gray-500 mt-1 text-sm">Kelola daftar hasil panen atau ternak Anda.</p>
        </div>
        <button onClick={() => openModal()} className="btn btn-primary">
          <PackagePlus className="w-5 h-5" />
          Tambah Produk
        </button>
      </div>

      <div className="card p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Cari produk..." 
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
            <div key={product.id} className="product-card flex flex-col">
              <div className="relative pb-[75%] bg-gray-100 overflow-hidden">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                    <ImageIcon className="w-8 h-8 opacity-50" />
                  </div>
                )}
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
                      <p className="text-[var(--amber-sun)] font-bold text-lg">
                        Rp{product.price.toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-gray-500">per {product.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-700">Sisa: {product.stock}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button 
                      onClick={() => openModal(product)} 
                      className="flex-1 btn btn-ghost btn-sm text-gray-600"
                    >
                      <Edit2 className="w-4 h-4 mr-1" /> Edit
                    </button>
                    <button 
                      onClick={() => setDeleteConfirmId(product.id)} 
                      className="flex-1 btn btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 border-transparent hover:border-red-200"
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Product Modal ─────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal max-h-[90vh] overflow-y-auto w-full max-w-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingProduct ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <button onClick={closeModal} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Image Upload */}
              <div>
                <label className="input-label">Foto Produk</label>
                <div className="mt-2 flex justify-center rounded-xl border border-dashed border-gray-300 px-6 py-8">
                  <div className="text-center">
                    {imagePreview ? (
                      <div className="mb-4 relative inline-block">
                        <img src={imagePreview} className="max-h-40 rounded-lg object-contain" alt="Preview" />
                      </div>
                    ) : (
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-300" aria-hidden="true" />
                    )}
                    <div className="mt-4 flex text-sm leading-6 text-gray-600 justify-center">
                      <label className="relative cursor-pointer rounded-md bg-white font-semibold text-[var(--green-nature)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--green-nature)] hover:text-[var(--green-mid)]">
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

              <div className="pt-4 border-t mt-6 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="btn btn-ghost">Batal</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Simpan Produk
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal max-w-sm text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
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

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.msg}
        </div>
      )}

    </div>
  )
}

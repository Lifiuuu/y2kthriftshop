'use client'

import { useState, useEffect } from 'react'
import { api, Product, Store, Category, Unit } from '@/lib/api'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'

export const productSchema = z.object({
  name: z.string().min(3, 'Nama produk minimal 3 karakter'),
  category: z.string().min(1, 'Kategori wajib dipilih'),
  description: z.string().optional(),
  price: z.number().min(100, 'Harga minimal Rp100'),
  stock: z.number().min(0, 'Stok tidak boleh negatif'),
  unit: z.string().min(1, 'Satuan wajib diisi (misal: kg, ikat)'),
})

export type ProductFormValues = z.infer<typeof productSchema>

export function useSupplierProduk() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  })

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    try {
      const [storeRes, prodRes, catRes, unitRes] = await Promise.all([
        api.stores.my(),
        api.products.supplierList().catch(() => ({ products: [] })),
        api.categories.list().catch(() => ({ categories: [] })),
        api.units.list().catch(() => ({ units: [] }))
      ])
      setStore(storeRes.store)
      setProducts(prodRes.products || [])
      setCategories(catRes.categories || [])
      setUnits(unitRes.units || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openModal = (prod: Product | null = null) => {
    setEditingProduct(prod)
    if (prod) {
      reset({ name: prod.name, category: prod.category, description: prod.description || '', price: Math.floor(Number(prod.price)), stock: Math.floor(Number(prod.stock)), unit: prod.unit })
      setImagePreview(prod.image_url || null)
    } else {
      reset({ name: '', category: '', description: '', price: 0, stock: 0, unit: 'kg' })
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
    if (e.target.files?.[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const uploadImageToSupabase = async (file: File) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `products/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    // Asumsi menggunakan bucket bernama 'products'
    const { error } = await supabase.storage.from('products').upload(fileName, file)
    if (error) throw new Error(`Gagal mengunggah gambar produk. Pastikan bucket 'products' tersedia. Detail: ${error.message}`)
    
    const { data: publicUrlData } = supabase.storage.from('products').getPublicUrl(fileName)
    return publicUrlData.publicUrl
  }

  const onSubmit = async (data: ProductFormValues) => {
    setIsSaving(true)
    
    try {
      let imageUrl: string | undefined = editingProduct?.image_url
      
      if (imageFile) {
        imageUrl = await uploadImageToSupabase(imageFile)
      }

      const payload = {
        name: data.name,
        category: data.category,
        description: data.description || '',
        price: data.price,
        stock: data.stock,
        unit: data.unit,
        image_url: imageUrl,
      }

      if (editingProduct) {
        await api.products.update(editingProduct.id, payload)
        setToast({ msg: 'Produk berhasil diperbarui!', type: 'success' })
      } else {
        await api.products.create(payload)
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

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  return {
    products, filteredProducts, categories, units, store, isLoading,
    search, setSearch,
    isModalOpen, editingProduct, isSaving,
    imageFile, imagePreview,
    toast,
    deleteConfirmId, setDeleteConfirmId, isDeleting,
    register, handleSubmit, errors,
    openModal, closeModal, onImageChange, onSubmit, handleDelete,
  }
}

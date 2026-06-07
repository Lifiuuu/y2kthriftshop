'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Store, Product } from '@/lib/api'
import { ArrowLeft, Loader2, Image as ImageIcon, MapPin, Package, Store as StoreIcon, ShoppingCart } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import Link from 'next/link'

export default function StoreProfilePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { addItem } = useCart()

  const [store, setStore] = useState<Store | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (!id) return
    api.stores.products(id)
      .then(r => {
        setStore(r.store)
        setProducts(r.products)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = (product: Product) => {
    const res = addItem(product, 1)
    setToast(res.success
      ? { msg: `${product.name} ditambahkan ke keranjang.`, type: 'success' }
      : { msg: res.error || 'Gagal menambahkan', type: 'error' }
    )
    setTimeout(() => setToast(null), 3000)
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    )
  }

  if (error || !store) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <StoreIcon className="w-16 h-16 text-[#EAE5D9]" />
        <h2 className="text-xl font-serif font-bold text-[#1A3626]">Toko tidak ditemukan</h2>
        <button onClick={() => router.back()} className="px-6 py-2.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-medium hover:bg-amber-600 transition-colors">Kembali</button>
      </div>
    )
  }

  return (
    <div className="pb-12 font-sans">
      {/* Breadcrumb */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-medium text-[#1A3626]/60 hover:text-amber-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      {/* Store Header */}
      <div className="relative rounded-[2rem] overflow-hidden bg-[#1A3626] text-[#F4EFE6] p-8 md:p-12 mb-10 shadow-xl border border-[#2A4A38]">
        {/* Organic Background Elements */}
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute -top-[40%] -right-[20%] w-[600px] h-[600px] bg-amber-600/20 rounded-full mix-blend-overlay filter blur-[100px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
          <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-[#F4EFE6] flex items-center justify-center text-4xl font-serif font-extrabold text-[#1A3626] shrink-0 shadow-lg border-2 border-amber-200">
            {store.store_name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="inline-block px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] bg-[#F4EFE6]/10 border border-[#F4EFE6]/20 backdrop-blur-md rounded-full text-amber-300 mb-3">
              Produsen Lokal
            </span>
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2 !text-[#F4EFE6]">{store.store_name}</h1>
            {store.address && (
              <p className="flex items-center justify-center md:justify-start gap-1.5 text-[#F4EFE6]/80 text-sm font-medium">
                <MapPin className="w-4 h-4 text-amber-400" /> {store.address}
              </p>
            )}
            {store.description && (
              <p className="mt-4 text-[#F4EFE6]/70 text-sm md:text-base max-w-2xl leading-relaxed">{store.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Etalase */}
      <div className="flex items-end justify-between mb-6 ml-1">
        <div>
          <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-2">Etalase Komoditas</h2>
          <p className="font-serif text-3xl text-[#1A3626]">
            Produk Tersedia <span className="text-amber-600 text-2xl">({products.length})</span>
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-3xl p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <Package className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif text-[#1A3626] mb-3">Belum ada komoditas</h3>
          <p className="text-[#1A3626]/60 text-sm max-w-md">Produsen ini belum mengunggah produk aktif. Silakan cek kembali nanti.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <div key={product.id} className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#EAE5D9] shadow-sm hover:shadow-xl transition-all duration-300">
              <Link href={`/dashboard/product/${product.id}`}>
                <div className="relative pb-[80%] bg-[#F4EFE6] overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[#1A3626]/10">
                      <ImageIcon className="w-12 h-12 opacity-30" strokeWidth={1} />
                    </div>
                  )}
                </div>
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <Link href={`/dashboard/product/${product.id}`}>
                  <h3 className="font-serif font-medium text-[#1A3626] text-xl leading-snug mb-3 line-clamp-2 group-hover:text-amber-700 transition-colors">
                    {product.name}
                  </h3>
                </Link>
                
                <div className="mt-auto pt-5 border-t border-[#EAE5D9]/50">
                  <div className="flex items-end justify-between mb-5">
                    <div>
                      <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-[0.1em] mb-1">Estimasi Harga</p>
                      <p className="text-[#1A3626] font-serif font-bold text-2xl tracking-tight leading-none">
                        Rp{new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                        <span className="text-sm text-[#1A3626]/40 font-sans font-medium ml-1">/{product.unit}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className={`w-full py-3 text-sm rounded-full font-bold tracking-wide transition-all ${
                      product.stock === 0
                        ? 'bg-[#F4EFE6] text-[#1A3626]/30 cursor-not-allowed'
                        : 'bg-[#1A3626] text-[#F4EFE6] hover:bg-[#2A4A38] shadow-md hover:shadow-xl hover:-translate-y-0.5'
                    }`}
                  >
                    {product.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-2xl shadow-xl font-medium border text-sm backdrop-blur-md z-50 animate-in slide-in-from-bottom-5 ${
          toast.type === 'success' 
            ? 'bg-[#1A3626]/90 text-[#F4EFE6] border-[#2A4A38]' 
            : 'bg-red-900/90 text-white border-red-800'
        }`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

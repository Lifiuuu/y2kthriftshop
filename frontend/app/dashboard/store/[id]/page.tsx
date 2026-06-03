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
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (error || !store) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <StoreIcon className="w-16 h-16 text-gray-300" />
        <h2 className="text-xl font-bold text-slate-800">Toko tidak ditemukan</h2>
        <button onClick={() => router.back()} className="btn btn-primary px-6">Kembali</button>
      </div>
    )
  }

  return (
    <div className="pb-12">
      {/* Breadcrumb */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      {/* Store Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-800 to-emerald-950 text-white p-8 mb-8 shadow-xl">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="relative z-10 flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl font-extrabold text-white shrink-0">
            {store.store_name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-1">{store.store_name}</h1>
            {store.address && (
              <p className="flex items-center gap-1.5 text-emerald-200 text-sm">
                <MapPin className="w-4 h-4" /> {store.address}
              </p>
            )}
            {store.description && (
              <p className="mt-3 text-emerald-100/80 text-sm max-w-xl leading-relaxed">{store.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Etalase */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-extrabold text-slate-900">
          Produk Toko <span className="text-emerald-600">({products.length})</span>
        </h2>
      </div>

      {products.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 flex flex-col items-center justify-center text-center">
          <Package className="w-14 h-14 text-emerald-200 mb-4" />
          <h3 className="text-xl font-bold text-slate-800 mb-2">Toko ini belum memiliki produk aktif</h3>
          <p className="text-slate-500 text-sm">Cek kembali nanti untuk melihat produk dari toko ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map(product => (
            <div key={product.id} className="glass-card flex flex-col group overflow-hidden rounded-2xl">
              <Link href={`/dashboard/product/${product.id}`}>
                <div className="relative pb-[75%] bg-emerald-50/50 overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ImageIcon className="w-10 h-10 text-emerald-200" />
                    </div>
                  )}
                </div>
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <Link href={`/dashboard/product/${product.id}`}>
                  <h3 className="font-bold text-slate-900 text-sm mb-1 line-clamp-2 hover:text-emerald-700 transition-colors">{product.name}</h3>
                </Link>
                <p className="text-amber-500 font-extrabold text-lg mt-auto">
                  Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                  <span className="text-gray-400 text-xs font-medium ml-1">/ {product.unit}</span>
                </p>
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock === 0}
                  className={`mt-3 w-full py-2 text-sm rounded-xl font-bold transition-all ${
                    product.stock === 0
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {product.stock === 0 ? 'Stok Habis' : (
                    <span className="flex items-center justify-center gap-1.5">
                      <ShoppingCart className="w-4 h-4" /> Tambah
                    </span>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>{toast.msg}</div>
      )}
    </div>
  )
}

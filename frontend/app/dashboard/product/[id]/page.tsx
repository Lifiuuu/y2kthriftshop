'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, Product, Store } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'
import { useAuth } from '@/contexts/AuthContext'
import { ShoppingCart, MessageCircle, ArrowLeft, Loader2, Image as ImageIcon, MapPin, Package, Plus, Minus, Zap } from 'lucide-react'
import Link from 'next/link'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { addItem } = useCart()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  const [product, setProduct] = useState<Product & { store?: Store } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!id) return
    api.products.get(id)
      .then(r => setProduct(r.product))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    if (!product) return
    const res = addItem(product, quantity)
    if (res.success) {
      setToast({ msg: `${product.name} ditambahkan ke keranjang.`, type: 'success' })
    } else {
      setToast({ msg: res.error || 'Gagal menambahkan', type: 'error' })
    }
    setTimeout(() => setToast(null), 3000)
  }

  const handleBuyNow = () => {
    if (!product) return
    const res = addItem(product, quantity)
    if (res.success) {
      router.push(`/dashboard/checkout?selected=${product.id}`)
    } else {
      setToast({ msg: res.error || 'Gagal memproses pesanan', type: 'error' })
      setTimeout(() => setToast(null), 3000)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <Package className="w-16 h-16 text-gray-300" />
        <h2 className="text-xl font-bold text-slate-800">Produk tidak ditemukan</h2>
        <p className="text-slate-500">Produk ini mungkin sudah tidak tersedia.</p>
        <button onClick={() => router.back()} className="btn btn-primary px-6">
          Kembali
        </button>
      </div>
    )
  }

  const formattedPrice = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(product.price))
  const store = product.store

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {/* Breadcrumb */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Hero Image */}
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-emerald-50 shadow-lg">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className="w-20 h-20 text-emerald-200" />
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="flex flex-col gap-4">
          {/* Category badge */}
          <span className="inline-flex w-fit px-3 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 rounded-full">
            {product.category}
          </span>

          <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="flex items-end gap-2">
            <span className="text-3xl font-extrabold text-amber-500">{formattedPrice}</span>
            <span className="text-slate-500 mb-1">/ {product.unit}</span>
          </div>

          {/* Stock */}
          <div className={`flex items-center gap-2 text-sm font-semibold ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            <Package className="w-4 h-4" />
            {product.stock > 0 ? `Stok: ${product.stock} ${product.unit}` : 'Stok Habis'}
          </div>

          {/* Description */}
          {product.description && (
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-sm font-bold text-slate-700 mb-2">Deskripsi Produk</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>
          )}

          {/* Store info */}
          {store && (
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-sm font-bold text-slate-700 mb-2">Dijual oleh</h2>
              <Link
                href={`/dashboard/store/${store.id}`}
                id={`product-detail-store-link`}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold shrink-0">
                  {store.store_name?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{store.store_name}</p>
                  {store.address && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {store.address}
                    </p>
                  )}
                </div>
              </Link>
            </div>
          )}

          {/* Quantity & Total Price */}
          <div className="border-t border-gray-100 pt-4 pb-2">
            <h2 className="text-sm font-bold text-slate-700 mb-3">Atur Jumlah</h2>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                  className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-extrabold text-lg text-slate-800 w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                  className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 text-right">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Harga</p>
                <p className="text-2xl font-black text-emerald-600">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(product.price) * quantity)}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              id="product-buy-now-btn"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
                product.stock === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-500/20 hover:shadow-xl hover:-translate-y-0.5'
              }`}
            >
              <Zap className="w-5 h-5" />
              {product.stock === 0 ? 'Stok Habis' : 'Beli Sekarang'}
            </button>

            <button
              id="product-add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
                product.stock === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              Keranjang
            </button>

            {store && (
              <Link
                id="product-chat-seller-btn"
                href={`/dashboard/chat?storeId=${store.id}`}
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold bg-white border-2 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-400 transition-all sm:w-auto w-full"
              >
                <MessageCircle className="w-5 h-5" />
                Chat
              </Link>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

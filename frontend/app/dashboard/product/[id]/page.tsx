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
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <Package className="w-16 h-16 text-[#EAE5D9]" />
        <h2 className="text-xl font-serif font-bold text-[#1A3626]">Produk tidak ditemukan</h2>
        <p className="text-[#1A3626]/60">Hasil bumi ini mungkin sudah tidak tersedia.</p>
        <button onClick={() => router.back()} className="px-6 py-2.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-medium hover:bg-amber-600 transition-colors">
          Kembali
        </button>
      </div>
    )
  }

  const formattedPrice = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(product.price))
  const store = product.store

  return (
    <div className="max-w-4xl mx-auto pb-12 font-sans">
      {/* Breadcrumb */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-medium text-[#1A3626]/60 hover:text-amber-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left: Hero Image */}
        <div className="relative aspect-square rounded-[2rem] overflow-hidden bg-[#F4EFE6] border border-[#EAE5D9] shadow-sm">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className="w-20 h-20 text-[#1A3626]/10" strokeWidth={1} />
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="flex flex-col gap-5">
          {/* Category badge */}
          <span className="inline-flex w-fit px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] bg-[#1A3626] text-[#F4EFE6] rounded-full">
            {product.category}
          </span>

          <h1 className="text-3xl lg:text-4xl font-serif font-bold text-[#1A3626] leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="flex items-end gap-2">
            <span className="text-4xl font-serif font-bold text-amber-600">{formattedPrice}</span>
            <span className="text-[#1A3626]/50 mb-1.5 font-medium">/ {product.unit}</span>
          </div>

          {/* Stock */}
          <div className={`flex items-center gap-2 text-sm font-bold tracking-wide ${product.stock > 0 ? 'text-[#1A3626]' : 'text-red-500'}`}>
            <Package className="w-4 h-4" />
            {product.stock > 0 ? `Tersedia: ${product.stock} ${product.unit}` : 'Stok Habis'}
          </div>

          {/* Description */}
          {product.description && (
            <div className="border-t border-[#EAE5D9] pt-5 mt-2">
              <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-3">Deskripsi Komoditas</h2>
              <p className="text-[#1A3626]/80 leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>
          )}

          {/* Store info */}
          {store && (
            <div className="border-t border-[#EAE5D9] pt-5 mt-2">
              <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-3">Produsen</h2>
              <Link
                href={`/dashboard/store/${store.id}`}
                id={`product-detail-store-link`}
                className="flex items-center gap-4 p-4 bg-white border border-[#EAE5D9] rounded-2xl hover:border-amber-200 hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-[#1A3626] flex items-center justify-center text-[#F4EFE6] font-serif font-bold text-lg shrink-0">
                  {store.store_name?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="font-serif font-bold text-lg text-[#1A3626] group-hover:text-amber-700 transition-colors">{store.store_name}</p>
                  {store.address && (
                    <p className="text-xs text-[#1A3626]/60 flex items-center gap-1.5 mt-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" /> {store.address}
                    </p>
                  )}
                </div>
              </Link>
            </div>
          )}

          {/* Quantity & Total Price */}
          <div className="border-t border-[#EAE5D9] pt-5 mt-2 pb-2">
            <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-4">Atur Jumlah</h2>
            <div className="flex flex-wrap items-center gap-6 justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                  className="w-12 h-12 rounded-full bg-white border border-[#EAE5D9] flex items-center justify-center text-[#1A3626] hover:bg-[#F4EFE6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="font-serif font-bold text-2xl text-[#1A3626] w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                  className="w-12 h-12 rounded-full bg-white border border-[#EAE5D9] flex items-center justify-center text-[#1A3626] hover:bg-[#F4EFE6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-[0.1em] mb-1">Estimasi Total</p>
                <p className="text-3xl font-serif font-bold text-amber-600">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(product.price) * quantity)}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              id="product-buy-now-btn"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-full font-bold tracking-wide transition-all ${
                product.stock === 0
                  ? 'bg-[#F4EFE6] text-[#1A3626]/30 cursor-not-allowed'
                  : 'bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 shadow-md hover:shadow-xl hover:-translate-y-0.5'
              }`}
            >
              <Zap className="w-5 h-5" />
              {product.stock === 0 ? 'Stok Habis' : 'Beli Langsung'}
            </button>

            <button
              id="product-add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-full font-bold tracking-wide border-2 transition-all ${
                product.stock === 0
                  ? 'bg-[#F4EFE6] text-[#1A3626]/30 border-[#EAE5D9] cursor-not-allowed'
                  : 'bg-white border-[#1A3626] text-[#1A3626] hover:bg-[#1A3626] hover:text-[#F4EFE6]'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              Keranjang
            </button>

            {store && (
              <Link
                id="product-chat-seller-btn"
                href={`/dashboard/chat?storeId=${store.id}`}
                className="flex items-center justify-center gap-2 w-14 h-14 rounded-full bg-white border border-[#EAE5D9] text-[#1A3626] hover:bg-[#F4EFE6] hover:text-amber-600 transition-colors shrink-0"
              >
                <MessageCircle className="w-6 h-6" />
              </Link>
            )}
          </div>
        </div>
      </div>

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

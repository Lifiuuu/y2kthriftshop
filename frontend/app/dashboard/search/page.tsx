'use client'

import { useState, useEffect } from 'react'
import { MapPin, Compass, ShoppingCart, Image as ImageIcon } from 'lucide-react'
import { useConsumerSearch, RADII_OPTIONS } from './useConsumerSearch'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'
import { api, Category } from '@/lib/api'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

// ── Styles ────────────────────────────────────────────────────────────────────
const productCard = 'glass-card flex flex-col group overflow-hidden rounded-3xl'
const imageWrapper = 'relative pb-[80%] bg-emerald-50/50 overflow-hidden'
const productImg   = 'absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get('q') || ''
  const initialCategory = searchParams.get('cat') || 'Semua'
  const initialRadius = searchParams.get('radius') ? Number(searchParams.get('radius')) : 999999
  
  const {
    filteredProducts, isLoading,
    search, setSearch,
    category, setCategory,
    radius, setRadius,
    locError, toast,
    handleAddToCart,
  } = useConsumerSearch(initialQuery, initialCategory, initialRadius)
  
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  const [categories, setCategories] = useState<Category[]>([])
  const [catLoading, setCatLoading] = useState(true)

  // Sync search and category when query params change
  useEffect(() => {
    const q = searchParams.get('q')
    setSearch(q || '')

    const cat = searchParams.get('cat')
    if (cat !== null) {
      setCategory(cat)
    }

    const rad = searchParams.get('radius')
    if (rad !== null) {
      setRadius(Number(rad))
    }
  }, [searchParams])

  // Fetch DB-driven categories
  useEffect(() => {
    api.categories.list()
      .then(r => setCategories(r.categories))
      .catch(() => {})
      .finally(() => setCatLoading(false))
  }, [])

  return (
    <div className="min-h-screen pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
          Hasil Pencarian
        </h1>
        {search && (
          <p className="text-slate-500">
            Menampilkan hasil untuk: <span className="font-bold text-emerald-600">"{search}"</span>
          </p>
        )}
      </div>

      {locError && (
        <div className="mb-6 p-4 bg-amber-50/80 text-amber-800 border border-amber-200/50 rounded-2xl flex items-center gap-3 text-sm">
          <Compass className="w-5 h-5 shrink-0 animate-pulse" />
          <p>Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default.</p>
        </div>
      )}

      {/* ── Category Rail ──────────────────────────────────────────────────── */}
      <section className="mb-6" aria-label="Kategori Produk">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Kategori</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
          <button
            onClick={() => router.push('/dashboard/search?cat=Semua')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all snap-start shadow-sm ${
              category === 'Semua'
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white scale-105'
                : 'bg-white text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            Semua
          </button>
          {catLoading
            ? [1,2,3,4,5,6].map(i => <div key={i} className="w-28 h-10 rounded-xl bg-gray-100 animate-pulse shrink-0" />)
            : categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => router.push(`/dashboard/search?cat=${cat.slug}`)}
                id={`cat-pill-${cat.slug}`}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all snap-start shadow-sm ${
                  category === cat.slug
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white scale-105'
                    : 'bg-white text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {cat.name}
              </button>
            ))
          }
        </div>
      </section>

      {/* ── Radius filter ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-6 w-fit bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
        <div className="bg-emerald-100 p-1.5 rounded-lg text-emerald-600">
          <MapPin className="w-4 h-4" />
        </div>
        <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Radius:</span>
        <select
          className="bg-transparent border-none font-bold text-emerald-700 outline-none cursor-pointer text-sm"
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
        >
          {RADII_OPTIONS.map(r => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      {/* ── Product Grid ─────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="glass-card rounded-3xl h-[380px] overflow-hidden flex flex-col">
              <div className="h-[55%] bg-gray-200 animate-pulse" />
              <div className="p-5 flex-1 space-y-3">
                <div className="h-3 bg-gray-200 rounded w-1/3 animate-pulse" />
                <div className="h-5 bg-gray-200 rounded w-3/4 animate-pulse" />
                <div className="h-8 bg-gray-200 rounded w-1/2 mt-auto animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
            <Compass className="w-10 h-10 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Tidak ada produk ditemukan</h3>
          <p className="text-slate-500 max-w-md">Coba ubah kata kunci pencarian, perluas jarak pencarian, atau pilih kategori lain.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <div key={(product as any).product_id || product.id || index} className={productCard}>
              <Link href={`/dashboard/product/${product.id}`}>
                <div className={imageWrapper}>
                  {product.image_url ? (
                    <img src={product.image_url} alt={(product as any).product_name || product.name} className={productImg} />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-emerald-900/10">
                      <ImageIcon className="w-12 h-12 opacity-30" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-md text-emerald-700 font-bold text-xs rounded-xl shadow-lg border border-white/20">
                      <span className="text-amber-500">⚡</span> {product.distance_km ? Number(product.distance_km).toFixed(1) : '?'} km
                    </span>
                  </div>
                </div>
              </Link>

              <div className="p-5 flex-1 flex flex-col">
                {/* Store name as link */}
                <div className="flex items-center justify-between mb-2">
                  <Link
                    href={`/dashboard/store/${product.store_id}`}
                    id={`store-link-${product.store_id}`}
                    className="text-xs font-bold text-emerald-600/80 tracking-wider uppercase bg-emerald-50 px-2 py-1 rounded-md hover:bg-emerald-100 transition-colors"
                  >
                    {product.store_name}
                  </Link>
                  {userId && product.store_id && (
                    <div className="bg-gray-50 rounded-full p-1 hover:bg-emerald-50 transition-colors">
                      <ChatButton storeId={product.store_id} userId={userId} variant="icon" />
                    </div>
                  )}
                </div>

                {/* Product title as link */}
                <Link href={`/dashboard/product/${product.id}`}>
                  <h3 className="font-extrabold text-slate-900 text-lg leading-tight mb-2 line-clamp-2 hover:text-emerald-700 transition-colors">
                    {(product as any).product_name || product.name}
                  </h3>
                </Link>

                <div className="mt-auto pt-4 border-t border-gray-50/50">
                  <p className="text-amber-500 font-extrabold text-xl tracking-tight">
                    Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                    <span className="text-sm text-gray-500 font-medium ml-1">/ {product.unit}</span>
                  </p>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className={`w-full mt-3 py-2.5 text-sm rounded-xl font-bold transition-all shadow-lg ${
                      product.stock === 0
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-xl hover:-translate-y-0.5 shadow-emerald-600/20'
                    }`}
                  >
                    {product.stock === 0 ? 'Stok Habis' : (
                      <span className="flex items-center justify-center gap-2">
                        <ShoppingCart className="w-4 h-4" />
                        Tambah ke Keranjang
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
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

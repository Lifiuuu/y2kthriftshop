'use client'

import { useState, useEffect } from 'react'
import { MapPin, Compass, ShoppingCart, Image as ImageIcon } from 'lucide-react'
import { useConsumerSearch, RADII_OPTIONS } from './useConsumerSearch'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'
import { api, Category } from '@/lib/api'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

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
    <div className="min-h-screen pb-12 font-sans">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#1A3626] mb-2">
          Hasil Pencarian
        </h1>
        {search && (
          <p className="text-[#1A3626]/70">
            Menampilkan hasil komoditas untuk: <span className="font-serif font-bold text-amber-600 text-lg">"{search}"</span>
          </p>
        )}
      </div>

      {locError && (
        <div className="mb-6 p-5 bg-[#F4EFE6] border border-amber-200/50 rounded-2xl flex items-start gap-4 text-sm text-[#1A3626] shadow-sm">
          <Compass className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold mb-1 text-amber-800">Akses Lokasi Terbatas</p>
            <p className="text-[#1A3626]/70">Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default.</p>
          </div>
        </div>
      )}

      {/* ── Category Rail ──────────────────────────────────────────────────── */}
      <section className="mb-6" aria-label="Kategori Produk">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Filter Komoditas</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
          <button
            onClick={() => router.push('/dashboard/search?cat=Semua')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all snap-start shadow-sm border ${
              category === 'Semua'
                ? 'bg-[#1A3626] text-[#F4EFE6] border-[#1A3626] scale-105'
                : 'bg-white text-[#1A3626] border-[#EAE5D9] hover:bg-[#F4EFE6] hover:border-amber-200'
            }`}
          >
            Semua Komoditas
          </button>
          {catLoading
            ? [1,2,3,4,5,6].map(i => <div key={i} className="w-28 h-10 rounded-full bg-white border border-[#EAE5D9] animate-pulse shrink-0" />)
            : categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => router.push(`/dashboard/search?cat=${cat.slug}`)}
                id={`cat-pill-${cat.slug}`}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all snap-start shadow-sm border ${
                  category === cat.slug
                    ? 'bg-[#1A3626] text-[#F4EFE6] border-[#1A3626] scale-105'
                    : 'bg-white text-[#1A3626] border-[#EAE5D9] hover:bg-[#F4EFE6] hover:border-amber-200'
                }`}
              >
                {cat.name}
              </button>
            ))
          }
        </div>
      </section>

      {/* ── Radius filter ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-8 w-fit bg-white px-4 py-2.5 rounded-2xl border border-[#EAE5D9] shadow-sm">
        <div className="bg-[#F4EFE6] p-2 rounded-xl text-amber-600">
          <MapPin className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold text-[#1A3626]/60 uppercase tracking-widest whitespace-nowrap">Radius:</span>
        <select
          className="bg-transparent border-none font-serif font-bold text-[#1A3626] outline-none cursor-pointer text-base"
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
            <div key={i} className="bg-white rounded-2xl border border-[#EAE5D9] h-[400px] overflow-hidden flex flex-col">
              <div className="h-[55%] bg-[#F4EFE6] animate-pulse" />
              <div className="p-6 flex-1 flex flex-col gap-3">
                <div className="h-3 bg-[#F4EFE6] rounded w-1/3 animate-pulse" />
                <div className="h-6 bg-[#F4EFE6] rounded w-3/4 animate-pulse" />
                <div className="h-10 bg-[#F4EFE6] rounded-full w-full mt-auto animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-3xl p-12 flex flex-col items-center justify-center text-center shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <Compass className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif text-[#1A3626] mb-3">Tidak ada hasil bumi ditemukan</h3>
          <p className="text-[#1A3626]/60 max-w-md font-light leading-relaxed">
            Coba ubah kata kunci pencarian, perluas jarak pencarian, atau pilih komoditas lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <div key={(product as any).product_id || product.id || index} className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#EAE5D9] shadow-sm hover:shadow-xl transition-all duration-300">
              <Link href={`/dashboard/product/${product.id}`}>
                <div className="relative pb-[80%] bg-[#F4EFE6] overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={(product as any).product_name || product.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[#1A3626]/10">
                      <ImageIcon className="w-12 h-12 opacity-30" strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-md text-[#1A3626] font-semibold text-xs rounded-full shadow-sm border border-[#EAE5D9]">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" /> {product.distance_km ? Number(product.distance_km).toFixed(1) : '?'} km
                    </span>
                  </div>
                </div>
              </Link>

              <div className="p-6 flex-1 flex flex-col">
                {/* Store name as link */}
                <div className="flex items-center justify-between mb-3">
                  <Link
                    href={`/dashboard/store/${product.store_id}`}
                    id={`store-link-${product.store_id}`}
                    className="text-[10px] font-bold text-[#1A3626]/50 tracking-[0.15em] uppercase hover:text-amber-600 transition-colors bg-[#F4EFE6] px-2.5 py-1 rounded-md"
                  >
                    {product.store_name}
                  </Link>
                  {userId && product.store_id && (
                    <div className="text-[#1A3626]/40 hover:text-emerald-600 transition-colors">
                      <ChatButton storeId={product.store_id} userId={userId} variant="icon" />
                    </div>
                  )}
                </div>

                {/* Product title as link */}
                <Link href={`/dashboard/product/${product.id}`}>
                  <h3 className="font-serif font-medium text-[#1A3626] text-xl leading-snug mb-3 line-clamp-2 group-hover:text-amber-700 transition-colors">
                    {(product as any).product_name || product.name}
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

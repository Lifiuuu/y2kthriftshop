'use client'

import { useState, useEffect } from 'react'
import { MapPin, Compass, ShoppingCart, Loader2, Image as ImageIcon, ListOrdered, FileText, Store as StoreIcon } from 'lucide-react'
import { useConsumerCatalog, RADII } from './useConsumerCatalog'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'
import { api, Category } from '@/lib/api'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

// ── Category Rail ─────────────────────────────────────────────────────────────
const CATEGORY_ICONS: Record<string, string> = {
  sayur: '🥬', buah: '🍎', daging: '🥩',
  ikan: '🐟', sembako: '🌾', olahan: '🧆',
}

// ── Quick Access Cards ────────────────────────────────────────────────────────
const QUICK_ACCESS = [
  { label: 'Pesanan Saya', href: '/dashboard/pesanan', icon: ListOrdered, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50', text: 'text-blue-600' },
  { label: 'Papan Lelang', href: '/dashboard/lelang',  icon: FileText,     color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50', text: 'text-amber-600' },
]

// ── Styles ────────────────────────────────────────────────────────────────────
const productCard = 'glass-card flex flex-col group overflow-hidden rounded-3xl'
const imageWrapper = 'relative pb-[80%] bg-emerald-50/50 overflow-hidden'
const productImg   = 'absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110'

export default function ConsumerCatalogPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const {
    filteredProducts, isLoading,
    locError, toast,
    handleAddToCart,
    hasMore,
  } = useConsumerCatalog()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  return (
    <div className="min-h-screen pb-12">
      {/* ── Promo Banner ──────────────────────────────────────────────────── */}
      <div className="relative mb-8 p-8 md:p-12 rounded-3xl overflow-hidden bg-[#042b15] text-white shadow-2xl">
        <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/20 rounded-full mix-blend-screen filter blur-[80px]" />
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-50 uppercase tracking-widest">Portal Konsumen</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] mb-2">
            <span className="text-white">Eksplorasi</span>{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">Hasil Bumi</span>
          </h1>
          <p className="text-emerald-100/80 text-lg max-w-xl font-light">
            Temukan bahan pangan segar langsung dari sumbernya di sekitar Anda dengan rantai pasok paling pendek.
          </p>
        </div>
      </div>

      {locError && (
        <div className="mb-6 p-4 bg-amber-50/80 text-amber-800 border border-amber-200/50 rounded-2xl flex items-center gap-3 text-sm">
          <Compass className="w-5 h-5 shrink-0 animate-pulse" />
          <p>Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default (Surabaya).</p>
        </div>
      )}

      {/* ── Quick Access Cards ─────────────────────────────────────────────── */}
      <section className="mb-8" aria-label="Akses Cepat">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Akses Cepat</h2>
        <div className="grid grid-cols-2 gap-4">
          {QUICK_ACCESS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                id={`quick-access-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={`flex items-center gap-4 p-5 rounded-2xl ${item.bg} border border-white hover:shadow-md transition-all hover:-translate-y-0.5 group`}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className={`font-bold text-sm ${item.text}`}>{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Lihat semua →</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>



      {/* ── Product Recommendation Grid ─────────────────────────────────────── */}
      <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Rekomendasi Produk</h2>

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
          <p className="text-slate-500 max-w-md">Perluas jarak pencarian atau pilih kategori lain untuk menemukan produk pertanian di sekitar Anda.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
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
          
          {hasMore && (
            <div className="flex justify-center mb-8">
              <Link href="/dashboard/search?radius=100" className="px-8 py-3 bg-white text-emerald-600 font-bold rounded-full border border-emerald-200 shadow-sm hover:bg-emerald-50 transition-colors">
                Tampilkan Lebih Banyak
              </Link>
            </div>
          )}
        </>
      )}

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { MapPin, Compass, ShoppingCart, Loader2, Image as ImageIcon, ListOrdered, FileText, Store as StoreIcon, ShieldCheck, Leaf, Anchor, Sprout } from 'lucide-react'
import { useConsumerCatalog, RADII } from './useConsumerCatalog'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'
import { api, Category } from '@/lib/api'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'

// ── Quick Access Cards ────────────────────────────────────────────────────────
const QUICK_ACCESS = [
  { label: 'Pesanan Saya', href: '/dashboard/pesanan', icon: ListOrdered },
  { label: 'Papan Lelang', href: '/dashboard/lelang',  icon: FileText },
]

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
    <div className="min-h-screen pb-12 font-sans bg-[#FAFAF8] px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* ── Promo Banner ──────────────────────────────────────────────────── */}
      <div className="relative mb-10 p-8 md:p-12 rounded-[2rem] overflow-hidden bg-[#1A3626] text-[#F4EFE6] shadow-xl border border-[#2A4A38]">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-full h-full opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute -top-[40%] -right-[20%] w-[600px] h-[600px] bg-amber-600/20 rounded-full mix-blend-overlay filter blur-[100px]" />
        <div className="absolute -bottom-[30%] -left-[10%] w-[400px] h-[400px] bg-emerald-500/20 rounded-full mix-blend-overlay filter blur-[80px]" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-6">
               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EFE6]/10 border border-[#F4EFE6]/20 backdrop-blur-md text-[10px] font-bold tracking-[0.2em] uppercase text-amber-300">
                 <ShieldCheck className="w-3 h-3" /> Ketahanan Pangan
               </span>
               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EFE6]/10 border border-[#F4EFE6]/20 backdrop-blur-md text-[10px] font-bold tracking-[0.2em] uppercase text-emerald-300">
                 <Leaf className="w-3 h-3" /> SDG #2 #8 #12 #17
               </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight leading-[1.15] mb-6">
              <span className="block text-[#F4EFE6] font-medium mb-2">Warisan Nusantara dari</span>
              <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">Petani, Peternak & Nelayan</span>
            </h1>
            <p className="text-[#F4EFE6]/80 text-lg font-light leading-relaxed mb-0">
              Dukung ketahanan pangan lokal dengan komoditas segar langsung dari sumbernya. Transparan, adil, dan memberdayakan ekonomi komunitas akar rumput.
            </p>
          </div>

          {/* Decorative Right Side / Badges */}
          <div className="hidden lg:flex flex-col gap-4 min-w-[200px]">
            <div className="bg-[#F4EFE6]/5 border border-[#F4EFE6]/10 p-4 rounded-2xl backdrop-blur-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-900/50 flex items-center justify-center border border-emerald-500/30">
                <Sprout className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-[#F4EFE6]/60 uppercase tracking-widest font-bold mb-1">Pertanian</p>
                <p className="font-serif text-lg text-emerald-200">Organik</p>
              </div>
            </div>
            <div className="bg-[#F4EFE6]/5 border border-[#F4EFE6]/10 p-4 rounded-2xl backdrop-blur-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-900/50 flex items-center justify-center border border-blue-500/30">
                <Anchor className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-[#F4EFE6]/60 uppercase tracking-widest font-bold mb-1">Perikanan</p>
                <p className="font-serif text-lg text-blue-200">Berkelanjutan</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {locError && (
        <div className="mb-8 p-5 bg-[#F4EFE6] border border-amber-200/50 rounded-2xl flex items-start gap-4 text-sm text-[#1A3626] shadow-sm">
          <Compass className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold mb-1 text-amber-800">Akses Lokasi Terbatas</p>
            <p className="text-[#1A3626]/70">Kami tidak dapat mengakses lokasi Anda. Saat ini menampilkan produk di area kurasi default (Surabaya).</p>
          </div>
        </div>
      )}

      {/* ── Quick Access Cards ─────────────────────────────────────────────── */}
      <section className="mb-12" aria-label="Akses Cepat">
        <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-4 ml-1">Layanan Utama</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUICK_ACCESS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                id={`quick-access-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={`flex items-center gap-5 p-6 rounded-2xl bg-white border border-[#EAE5D9] shadow-sm hover:shadow-md hover:border-amber-200 transition-all group`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center bg-[#F4EFE6] text-[#1A3626] group-hover:bg-amber-100 group-hover:text-amber-700 transition-colors`}>
                  <Icon className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <div>
                  <p className={`font-serif font-medium text-xl text-[#1A3626]`}>{item.label}</p>
                  <p className="text-[10px] text-[#1A3626]/50 font-bold tracking-[0.15em] uppercase mt-1">Akses Portal &rarr;</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ── Product Recommendation Grid ─────────────────────────────────────── */}
      <div className="flex items-end justify-between mb-6 ml-1">
        <div>
           <h2 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-2">Pilihan Kurasi</h2>
           <p className="font-serif text-3xl text-[#1A3626]">Hasil Bumi Terbaik Hari Ini</p>
        </div>
      </div>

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
          <h3 className="text-2xl font-serif text-[#1A3626] mb-3">Tidak ada hasil bumi di sekitar</h3>
          <p className="text-[#1A3626]/60 max-w-md font-light leading-relaxed">
            Perluas radius pencarian Anda untuk menemukan komoditas segar dari petani dan peternak di wilayah yang lebih luas.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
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
          
          {hasMore && (
            <div className="flex justify-center mb-8">
              <Link href="/dashboard/search?radius=100" className="px-8 py-3.5 bg-white text-[#1A3626] font-bold text-sm uppercase tracking-wider rounded-full border border-[#EAE5D9] shadow-sm hover:bg-[#F4EFE6] hover:border-amber-200 transition-all">
                Jelajahi Lebih Banyak Hasil Bumi
              </Link>
            </div>
          )}
        </>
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

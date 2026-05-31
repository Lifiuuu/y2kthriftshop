'use client'

import { MapPin, Search, Compass, ShoppingCart, Loader2, Image as ImageIcon } from 'lucide-react'
import { useConsumerCatalog, CATEGORIES, RADII } from './useConsumerCatalog'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  locWarning: 'mb-6 p-4 bg-amber-50/80 backdrop-blur-md text-amber-800 border border-amber-200/50 rounded-2xl flex items-center gap-3 text-sm shadow-sm',
  filterCard: 'sticky top-[88px] z-30 glass-panel p-3 mb-8 space-y-4 rounded-2xl transition-all',
  filterRow: 'flex flex-col md:flex-row gap-4 items-center',
  searchWrapper: 'relative flex-1 w-full',
  searchIcon: 'absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5',
  radiusWrapper: 'flex items-center gap-3 w-full md:w-auto bg-white/50 px-4 py-2 rounded-xl border border-gray-100',
  categoryPill: (active: boolean) =>
    `px-5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 shadow-sm ${active ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white scale-105' : 'bg-white text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
    }`,
  productCard: 'glass-card flex flex-col group overflow-hidden rounded-3xl',
  imageWrapper: 'relative pb-[80%] bg-emerald-50/50 overflow-hidden',
  productImg: 'absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110',
  imageFallback: 'absolute inset-0 flex items-center justify-center text-emerald-900/10',
  distanceBadge: 'absolute top-3 left-3 z-10',
  productBody: 'p-5 flex-1 flex flex-col',
  priceRow: 'mt-auto pt-4 border-t border-gray-50/50',
  price: 'text-amber-500 font-extrabold text-xl tracking-tight',
  addBtn: 'btn w-full mt-4 py-3 text-sm rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerCatalogPage() {
  const {
    filteredProducts, isLoading,
    search, setSearch,
    category, setCategory,
    radius, setRadius,
    locError, toast,
    handleAddToCart,
  } = useConsumerCatalog()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  return (
    <div className="min-h-screen pb-12">
      {/* ── Immersive Header ────────────────────────────────────────────── */}
      <div className="relative mb-8 p-8 md:p-12 rounded-3xl overflow-hidden bg-[#042b15] text-white shadow-2xl">
        <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/20 rounded-full mix-blend-screen filter blur-[80px]"></div>
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="text-xs font-semibold text-emerald-50 uppercase tracking-widest">Portal Konsumen</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] mb-2">
            <span className="text-white">Eksplorasi</span> <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">Hasil Bumi</span>
          </h1>
          <p className="text-emerald-100/80 text-lg max-w-xl font-light">
            Temukan bahan pangan segar langsung dari sumbernya di sekitar Anda dengan rantai pasok paling pendek.
          </p>
        </div>
      </div>

      {locError && (
        <div className={styles.locWarning}>
          <Compass className="w-5 h-5 shrink-0 animate-pulse" />
          <p>Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default (Surabaya).</p>
        </div>
      )}

      {/* ── Sticky Filter Pill Bar ────────────────────────────────────────── */}
      <div className={styles.filterCard}>
        <div className={styles.filterRow}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} />
            <input type="text" placeholder="Cari komoditas atau pemasok..." className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-slate-900 shadow-sm"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className={styles.radiusWrapper}>
            <div className="bg-emerald-100 p-1.5 rounded-lg text-emerald-600">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Radius:</span>
            <select className="bg-transparent border-none font-bold text-emerald-700 outline-none cursor-pointer" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
              {RADII.map(r => <option key={r} value={r}>{r} km</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-hide snap-x">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`${styles.categoryPill(category === cat)} snap-start`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Product Matrix Grid ───────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="glass-card rounded-3xl h-[400px] overflow-hidden flex flex-col">
              <div className="h-[55%] bg-gray-200 animate-pulse"></div>
              <div className="p-5 flex-1 space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mt-auto animate-pulse"></div>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <div key={(product as any).product_id || product.id || index} className={styles.productCard}>
              <div className={styles.imageWrapper}>
                {product.image_url ? (
                  <img src={product.image_url} alt={(product as any).product_name || product.name} className={styles.productImg} />
                ) : (
                  <div className={styles.imageFallback}><ImageIcon className="w-12 h-12 opacity-30" /></div>
                )}
                <div className={styles.distanceBadge}>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-md text-emerald-700 font-bold text-xs rounded-xl shadow-lg border border-white/20">
                    <span className="text-amber-500">⚡</span> {product.distance_km ? Number(product.distance_km).toFixed(1) : '?'} km
                  </span>
                </div>
              </div>
              <div className={styles.productBody}>
                {/* Store name row with inline Chat button */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-600/80 tracking-wider uppercase bg-emerald-50 px-2 py-1 rounded-md">{product.store_name}</span>
                  {userId && product.store_id && (
                    <div className="bg-gray-50 rounded-full p-1 hover:bg-emerald-50 transition-colors">
                      <ChatButton
                        storeId={product.store_id}
                        userId={userId}
                        variant="icon"
                      />
                    </div>
                  )}
                </div>
                <h3 className="font-extrabold text-slate-900 text-xl leading-tight mb-2 line-clamp-2 hover:text-emerald-700 transition-colors cursor-pointer">
                  {(product as any).product_name || product.name}
                </h3>

                <div className={styles.priceRow}>
                  <p className={styles.price}>
                    Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                    <span className="text-sm text-gray-500 font-medium ml-1">/ {product.unit}</span>
                  </p>

                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className={`${styles.addBtn} ${product.stock === 0 ? 'bg-gray-100 text-gray-400' : 'bg-emerald-600 text-white'}`}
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

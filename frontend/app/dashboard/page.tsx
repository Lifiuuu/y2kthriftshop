'use client'

import { MapPin, Search, Compass, ShoppingCart, Loader2, Image as ImageIcon } from 'lucide-react'
import { useConsumerCatalog, CATEGORIES, RADII } from './useConsumerCatalog'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  locWarning: 'mb-6 p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg flex items-center gap-3 text-sm',
  filterCard: 'card p-4 mb-8 space-y-4',
  filterRow: 'flex flex-col md:flex-row gap-4',
  searchWrapper: 'relative flex-1',
  searchIcon: 'absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5',
  radiusWrapper: 'flex items-center gap-2 w-full md:w-auto',
  categoryPill: (active: boolean) =>
    `px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      active ? 'bg-[var(--green-nature)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`,
  productCard: 'product-card flex flex-col group',
  imageWrapper: 'relative pb-[75%] bg-gray-100 overflow-hidden',
  productImg: 'absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500',
  imageFallback: 'absolute inset-0 flex items-center justify-center text-gray-400',
  distanceBadge: 'absolute top-2 left-2',
  productBody: 'p-4 flex-1 flex flex-col',
  priceRow: 'mt-auto pt-3',
  price: 'text-[var(--amber-sun)] font-bold text-lg',
  addBtn: 'btn btn-primary btn-full mt-3 py-2 text-sm rounded-lg',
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
    <div>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Eksplor Hasil Bumi</h1>
        <p className="text-gray-500 mt-1">Temukan bahan pangan segar langsung dari sumbernya di sekitar Anda.</p>
      </div>

      {locError && (
        <div className={styles.locWarning}>
          <Compass className="w-5 h-5 shrink-0" />
          <p>Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default (Surabaya).</p>
        </div>
      )}

      {/* ── Filters ──────────────────────────────────────────────────────── */}
      <div className={styles.filterCard}>
        <div className={styles.filterRow}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} />
            <input type="text" placeholder="Cari tomat, daging sapi, dll..." className="input pl-10"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className={styles.radiusWrapper}>
            <MapPin className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-semibold whitespace-nowrap">Jarak Maks:</span>
            <select className="input w-full md:w-auto font-semibold" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
              {RADII.map(r => <option key={r} value={r}>{r} km</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={styles.categoryPill(category === cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Product Grid ─────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid-products">
          {[1, 2, 3, 4].map(i => <div key={i} className="product-card skeleton h-[320px]" />)}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🛒</div>
          <h3 className="text-lg font-bold">Tidak ada produk ditemukan</h3>
          <p className="mt-2 text-gray-500">Coba perluas jarak pencarian atau pilih kategori lain.</p>
        </div>
      ) : (
        <div className="grid-products">
          {filteredProducts.map((product, index) => (
            <div key={(product as any).product_id || product.id || index} className={styles.productCard}>
              <div className={styles.imageWrapper}>
                {product.image_url ? (
                  <img src={product.image_url} alt={(product as any).product_name || product.name} className={styles.productImg} />
                ) : (
                  <div className={styles.imageFallback}><ImageIcon className="w-8 h-8 opacity-30" /></div>
                )}
                <div className={styles.distanceBadge}>
                  <span className="distance-badge shadow-sm">
                    <MapPin className="w-3 h-3" /> {product.distance_km ? Number(product.distance_km).toFixed(1) : '?'} km
                  </span>
                </div>
              </div>
              <div className={styles.productBody}>
                {/* Store name row with inline Chat button */}
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-gray-500 uppercase">{product.store_name}</span>
                  {userId && product.store_id && (
                    <ChatButton
                      storeId={product.store_id}
                      userId={userId}
                      variant="icon"
                    />
                  )}
                </div>
                <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 line-clamp-2">
                  {(product as any).product_name || product.name}
                </h3>
                <div className={styles.priceRow}>
                  <p className={styles.price}>
                    Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(product.price))}
                    <span className="text-xs text-gray-500 font-normal ml-1">/ {product.unit}</span>
                  </p>
                  <button onClick={() => handleAddToCart(product)} disabled={product.stock === 0} className={styles.addBtn}>
                    <ShoppingCart className="w-4 h-4" />
                    {product.stock === 0 ? 'Stok Habis' : 'Tambah'}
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

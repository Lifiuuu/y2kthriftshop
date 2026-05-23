'use client'

import { useState, useEffect } from 'react'
import { fetchLocalProducts, NearbyProduct } from '@/lib/api/geospatial'
import { useCart } from '@/contexts/CartContext'
import { MapPin, Search, Compass, ShoppingCart, Loader2, Image as ImageIcon } from 'lucide-react'

// Default center (Surabaya) if geolocation fails
const DEFAULT_LAT = -7.250445
const DEFAULT_LNG = 112.768845

const CATEGORIES = ['Semua', 'Sayur', 'Buah', 'Ikan', 'Daging', 'Produk Peternakan']
const RADII = [5, 10, 25, 50, 100]

export default function ConsumerCatalogPage() {
  const { addItem } = useCart()
  
  const [products, setProducts] = useState<NearbyProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')
  const [radius, setRadius] = useState(10)
  
  const [userLoc, setUserLoc] = useState<{lat: number, lng: number} | null>(null)
  const [locError, setLocError] = useState(false)
  const [toast, setToast] = useState<{msg: string, type: 'success'|'error'} | null>(null)

  useEffect(() => {
    // Try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        () => {
          setLocError(true)
          setUserLoc({ lat: DEFAULT_LAT, lng: DEFAULT_LNG }) // Fallback
        }
      )
    } else {
      setLocError(true)
      setUserLoc({ lat: DEFAULT_LAT, lng: DEFAULT_LNG })
    }
  }, [])

  useEffect(() => {
    if (userLoc) {
      fetchProducts()
    }
  }, [userLoc, radius, category])

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      // Set category to undefined if 'Semua' is selected so the RPC returns all categories
      const selectedCat = category === 'Semua' ? undefined : category.toLowerCase()

      const data = await fetchLocalProducts(
        userLoc!.lat,
        userLoc!.lng,
        radius,
        selectedCat
      )

      setProducts(data || [])
    } catch (err) {
      console.error('Error fetching products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddToCart = (product: NearbyProduct) => {
    const res = addItem(product, 1)
    if (res.success) {
      setToast({ msg: `${product.name} ditambahkan ke keranjang.`, type: 'success' })
    } else {
      setToast({ msg: res.error || 'Gagal menambahkan', type: 'error' })
    }
    setTimeout(() => setToast(null), 3000)
  }

  const filteredProducts = search.trim() === '' 
    ? products 
    : products.filter(p => ((p as any).product_name || p.name || '').toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Eksplor Hasil Bumi</h1>
        <p className="text-gray-500 mt-1">Temukan bahan pangan segar langsung dari sumbernya di sekitar Anda.</p>
      </div>

      {locError && (
        <div className="mb-6 p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg flex items-center gap-3 text-sm">
          <Compass className="w-5 h-5 shrink-0" />
          <p>Kami tidak dapat mengakses lokasi Anda. Menampilkan produk di area default (Surabaya).</p>
        </div>
      )}

      {/* ── Filters ───────────────────────────────────────────────────────── */}
      <div className="card p-4 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Cari tomat, daging sapi, dll..." 
              className="input pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <MapPin className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-semibold whitespace-nowrap">Jarak Maks:</span>
            <select 
              className="input w-full md:w-auto font-semibold"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            >
              {RADII.map(r => (
                <option key={r} value={r}>{r} km</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                category === cat 
                  ? 'bg-[var(--green-nature)] text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Product Grid ──────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid-products">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="product-card skeleton h-[320px]"></div>
          ))}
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
            <div key={(product as any).product_id || product.id || index} className="product-card flex flex-col group">
              <div className="relative pb-[75%] bg-gray-100 overflow-hidden">
                {product.image_url ? (
                  <img src={product.image_url} alt={(product as any).product_name || product.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                    <ImageIcon className="w-8 h-8 opacity-30" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className="distance-badge shadow-sm">
                    <MapPin className="w-3 h-3" /> {product.distance_km?.toFixed(1)} km
                  </span>
                </div>
              </div>
              
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-gray-500 uppercase mb-1">{product.store_name}</span>
                <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1 line-clamp-2">{(product as any).product_name || product.name}</h3>
                
                <div className="mt-auto pt-3">
                  <p className="text-[var(--amber-sun)] font-bold text-lg">
                    Rp{product.price.toLocaleString('id-ID')}
                    <span className="text-xs text-gray-500 font-normal ml-1">/ {product.unit}</span>
                  </p>
                  
                  <button 
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="btn btn-primary btn-full mt-3 py-2 text-sm rounded-lg"
                  >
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

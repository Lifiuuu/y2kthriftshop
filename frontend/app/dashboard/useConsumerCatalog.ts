'use client'

import { useState, useEffect } from 'react'
import { api, Product } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'

const DEFAULT_LAT = -7.250445
const DEFAULT_LNG = 112.768845

export const CATEGORIES = ['Semua', 'Sayur', 'Buah', 'Ikan', 'Daging', 'Produk Peternakan']
export const RADII = [5, 10, 25, 50, 100]

export function useConsumerCatalog() {
  const { addItem } = useCart()

  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [category, setCategory] = useState('Semua')
  const [radius] = useState(100) // Fixed to 100km for dashboard
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null)
  const [locError, setLocError] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  // Geolocation effect
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {
          setLocError(true)
          setUserLoc({ lat: DEFAULT_LAT, lng: DEFAULT_LNG })
        }
      )
    } else {
      setLocError(true)
      setUserLoc({ lat: DEFAULT_LAT, lng: DEFAULT_LNG })
    }
  }, [])

  // Fetch when location or filters change
  useEffect(() => {
    if (userLoc) fetchProducts()
  }, [userLoc, radius, category])

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const selectedCat = category === 'Semua' ? undefined : category.toLowerCase()
      const res = await api.products.list({
        lat: userLoc!.lat,
        lng: userLoc!.lng,
        radius: radius,
        ...(selectedCat ? { category: selectedCat } : {})
      })
      setProducts(res.data || [])
    } catch (err) {
      console.error('Error fetching products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddToCart = (product: Product) => {
    const res = addItem(product, 1)
    if (res.success) {
      setToast({ msg: `${product.name} ditambahkan ke keranjang.`, type: 'success' })
    } else {
      setToast({ msg: res.error || 'Gagal menambahkan', type: 'error' })
    }
    setTimeout(() => setToast(null), 3000)
  }

  // Only show max 12 products on dashboard
  const slicedProducts = products.slice(0, 12)
  const hasMore = products.length > 12

  return {
    filteredProducts: slicedProducts,
    hasMore,
    isLoading,
    category,
    radius,
    locError,
    toast,
    handleAddToCart,
  }
}

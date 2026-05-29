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
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')
  const [radius, setRadius] = useState(10)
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

  const filteredProducts = search.trim() === ''
    ? products
    : products.filter(p =>
        ((p as any).product_name || p.name || '').toLowerCase().includes(search.toLowerCase())
      )

  return {
    products,
    filteredProducts,
    isLoading,
    search,
    setSearch,
    category,
    setCategory,
    radius,
    setRadius,
    locError,
    toast,
    handleAddToCart,
  }
}

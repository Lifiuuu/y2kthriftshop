'use client'

import { useState, useEffect } from 'react'
import { api, Product } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'

const DEFAULT_LAT = -7.250445
const DEFAULT_LNG = 112.768845

export const RADII_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
  { value: 100, label: '100 km' },
  { value: 999999, label: 'Semua' }
]

export function useConsumerSearch(
  initialSearch: string,
  initialCategory: string = 'Semua',
  initialRadius: number = 999999
) {
  const { addItem } = useCart()

  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState(initialSearch)
  const [category, setCategory] = useState(initialCategory)
  const [radius, setRadius] = useState(initialRadius)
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

  // Sync search state when URL changes, but don't auto-fetch unless we want to.
  // Actually, wait, search keyword is used for client-side filtering below if we fetch all.
  // But wait, it's better to filter by search here.

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const selectedCat = category === 'Semua' ? undefined : category.toLowerCase()
      
      const payload: any = {
        radius: radius,
      }
      
      // If radius is 999999 ("Semua"), we can still send lat/lng to get distance_km sorted results,
      // or we can omit them to skip geolocation filtering. The API supports a huge radius.
      payload.lat = userLoc!.lat
      payload.lng = userLoc!.lng
      
      if (selectedCat) {
        payload.category = selectedCat
      }

      const res = await api.products.list(payload)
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

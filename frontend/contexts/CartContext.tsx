'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Product, Store } from '@/lib/api'

interface CartItem {
  product: Product
  quantity: number
}

interface CartContextType {
  items: CartItem[]
  storeId: string | null
  storeName: string | null
  totalItems: number
  totalPrice: number
  addItem: (product: Product, quantity: number) => { success: boolean; error?: string }
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  removePurchasedItems: (purchasedItemIds: string[]) => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [storeId, setStoreId] = useState<string | null>(null)
  const [storeName, setStoreName] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('agridirect_cart')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setItems(parsed.items || [])
        setStoreId(parsed.storeId || null)
        setStoreName(parsed.storeName || null)
      } catch (e) {
        console.error('Failed to parse cart', e)
      }
    }
    setMounted(true)
  }, [])

  // Save to localStorage on change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('agridirect_cart', JSON.stringify({ items, storeId, storeName }))
    }
  }, [items, storeId, storeName, mounted])

  const addItem = (product: Product, quantity: number) => {

    setItems(prev => {
      const getProductId = (p: any) => p.product_id || p.id
      const inId = getProductId(product)
      
      const existing = prev.find(i => getProductId(i.product) === inId)
      if (existing) {
        return prev.map(i => getProductId(i.product) === inId 
          ? { ...i, quantity: i.quantity + quantity }
          : i
        )
      }
      return [...prev, { product, quantity }]
    })

    if (!storeId) {
      setStoreId(product.store_id)
      setStoreName(product.store_name || 'Toko')
    }

    return { success: true }
  }

  const removeItem = (productId: string) => {
    setItems(prev => {
      const getProductId = (p: any) => p.product_id || p.id
      const updated = prev.filter(i => getProductId(i.product) !== productId)
      if (updated.length === 0) {
        setStoreId(null)
        setStoreName(null)
      }
      return updated
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    setItems(prev => prev.map(i => {
      const getProductId = (p: any) => p.product_id || p.id
      return getProductId(i.product) === productId ? { ...i, quantity } : i
    }))
  }

  const clearCart = () => {
    setItems([])
    setStoreId(null)
    setStoreName(null)
  }

  const removePurchasedItems = (purchasedItemIds: string[]) => {
    setItems(prev => {
      const getProductId = (p: any) => p.product_id || p.id
      const updated = prev.filter(i => !purchasedItemIds.includes(getProductId(i.product)))
      if (updated.length === 0) {
        setStoreId(null)
        setStoreName(null)
      }
      return updated
    })
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)

  return (
    <CartContext.Provider value={{
      items, storeId, storeName, totalItems, totalPrice,
      addItem, removeItem, updateQuantity, clearCart, removePurchasedItems
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

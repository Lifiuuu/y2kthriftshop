'use client'

import { useState, useMemo } from 'react'
import { useCart } from '@/contexts/CartContext'
import { useRouter } from 'next/navigation'

export function useKeranjang() {
  const { items, updateQuantity, removeItem, clearCart } = useCart()
  const router = useRouter()

  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([])

  // Group items by store
  const groupedItems = useMemo(() => {
    return items.reduce((acc, item) => {
      const sName = (item.product as any).store?.store_name || (item.product as any).store_name || item.product.store_name || 'Toko'
      const sId = (item.product as any).store_id || item.product.store_id || 'unknown'
      if (!acc[sId]) acc[sId] = { storeName: sName, items: [] }
      acc[sId].items.push(item)
      return acc
    }, {} as Record<string, { storeName: string; items: typeof items }>)
  }, [items])

  const handleToggleItem = (productId: string) => {
    setSelectedItemIds(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    )
  }

  const handleToggleStore = (storeId: string) => {
    const storeItems = groupedItems[storeId].items.map(i => (i.product as any).product_id || i.product.id)
    const allSelected = storeItems.every(id => selectedItemIds.includes(id))
    if (allSelected) {
      setSelectedItemIds(prev => prev.filter(id => !storeItems.includes(id)))
    } else {
      setSelectedItemIds(prev => Array.from(new Set([...prev, ...storeItems])))
    }
  }

  const handleToggleAll = () => {
    if (selectedItemIds.length === items.length) {
      setSelectedItemIds([])
    } else {
      setSelectedItemIds(items.map(i => (i.product as any).product_id || i.product.id))
    }
  }

  const selectedItemsDetails = useMemo(() => {
    return items.filter(i => {
      const pId = (i.product as any).product_id || i.product.id
      return selectedItemIds.includes(pId)
    })
  }, [items, selectedItemIds])

  const totalSelectedPrice = selectedItemsDetails.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const totalSelectedCount = selectedItemsDetails.reduce((sum, item) => sum + item.quantity, 0)

  const handleCheckout = () => {
    if (selectedItemIds.length === 0) {
      alert('Pilih setidaknya satu produk untuk checkout.')
      return
    }
    router.push('/dashboard/checkout?selected=' + selectedItemIds.join(','))
  }

  return {
    items,
    groupedItems,
    selectedItemIds,
    selectedItemsDetails,
    totalSelectedPrice,
    totalSelectedCount,
    updateQuantity,
    removeItem,
    handleToggleItem,
    handleToggleStore,
    handleToggleAll,
    handleCheckout,
  }
}

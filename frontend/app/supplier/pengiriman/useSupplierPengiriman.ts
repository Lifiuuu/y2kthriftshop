'use client'

import { useState, useEffect, useRef } from 'react'
import { api, Order } from '@/lib/api'
import JsBarcode from 'jsbarcode'

export function useSupplierPengiriman() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeBarcode, setActiveBarcode] = useState<string | null>(null)
  const barcodeRef = useRef<SVGSVGElement>(null)

  useEffect(() => { loadOrders() }, [])

  const loadOrders = async () => {
    try {
      const res = await api.orders.supplierList('processing')
      setOrders(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const markAsShipped = async (id: string) => {
    try {
      await api.orders.ship(id)
      await loadOrders()
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status pengiriman.')
    }
  }

  const generateBarcode = (uuid: string) => {
    setActiveBarcode(uuid)
    setTimeout(() => {
      if (barcodeRef.current) {
        JsBarcode(barcodeRef.current, uuid, {
          format: 'CODE128', width: 2, height: 100,
          displayValue: true, fontOptions: 'bold', fontSize: 14, margin: 10,
        })
      }
    }, 100)
  }

  const handlePrint = () => window.print()

  return { orders, isLoading, activeBarcode, setActiveBarcode, barcodeRef, markAsShipped, generateBarcode, handlePrint }
}

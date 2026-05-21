'use client'

import { useState, useEffect, useRef } from 'react'
import { api, Order } from '@/lib/api'
import { Loader2, Printer, MapPin, Package, CheckCircle2 } from 'lucide-react'
import JsBarcode from 'jsbarcode'

export default function SupplierShippingPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeBarcode, setActiveBarcode] = useState<string | null>(null)
  
  const barcodeRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      // Get processing and shipped orders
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
          format: 'CODE128',
          width: 2,
          height: 100,
          displayValue: true,
          fontOptions: 'bold',
          fontSize: 14,
          margin: 10
        })
      }
    }, 100)
  }

  const handlePrint = () => {
    window.print()
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  return (
    <div>
      <div className="mb-6 hide-print">
        <h1 className="text-2xl font-bold text-gray-900">Pengiriman & Barcode</h1>
        <p className="text-gray-500 mt-1">Kelola pesanan yang perlu dikirim dan cetak barcode tanda terima.</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state card hide-print">
          <div className="empty-state-icon"><Package className="w-16 h-16 opacity-50 mx-auto" /></div>
          <h3 className="text-lg font-bold">Tidak ada pesanan perlu dikirim</h3>
          <p className="mt-2 text-gray-500">Semua pesanan Anda telah diproses atau belum ada pesanan baru.</p>
        </div>
      ) : (
        <div className="space-y-4 hide-print">
          {orders.map(order => (
            <div key={order.id} className="card p-5">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold bg-gray-100 px-2 py-1 rounded">
                      ID: {order.id.split('-')[0].toUpperCase()}
                    </span>
                    <span className="badge badge-blue">Perlu Dikirim</span>
                  </div>
                  
                  <div>
                    <p className="font-bold text-gray-900">
                      {order.customer?.full_name || 'Konsumen'}
                    </p>
                    <p className="text-sm text-gray-600 flex items-start gap-1 mt-1">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-gray-400" />
                      {order.delivery_address || '-'}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg text-sm border border-gray-100">
                    <p className="font-bold mb-1">Item Pesanan:</p>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {order.items?.map(item => (
                        <li key={item.id}>{item.quantity} {item.unit} - {item.product_name}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="w-full md:w-48 shrink-0 flex flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-4">
                  <button 
                    onClick={() => generateBarcode(order.delivery_barcode)}
                    className="btn btn-outline btn-full"
                  >
                    Generate Barcode
                  </button>
                  <button 
                    onClick={() => markAsShipped(order.id)}
                    className="btn btn-primary btn-full"
                  >
                    Tandai Dikirim
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Print Modal ────────────────────────────────────────────────────── */}
      {activeBarcode && (
        <div className="modal-overlay hide-print">
          <div className="modal max-w-lg text-center relative">
            <h2 className="text-xl font-bold mb-4">Barcode Pengiriman</h2>
            <p className="text-sm text-gray-500 mb-6">Cetak dan tempelkan barcode ini pada paket Anda. Konsumen wajib memindai barcode ini sebagai tanda terima.</p>
            
            <div className="border-2 border-dashed border-gray-300 p-8 rounded-xl bg-white mb-6 print-area mx-auto inline-block">
              <svg ref={barcodeRef}></svg>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setActiveBarcode(null)} className="flex-1 btn btn-ghost">Tutup</button>
              <button onClick={handlePrint} className="flex-1 btn btn-primary">
                <Printer className="w-5 h-5" /> Cetak Barcode
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Print Styles CSS Injection ────────────────────────────────────── */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; height: auto; border: none; }
          .hide-print { display: none !important; }
        }
      `}} />

    </div>
  )
}

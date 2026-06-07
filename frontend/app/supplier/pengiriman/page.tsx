'use client'

import { Loader2, Printer, MapPin, Package } from 'lucide-react'
import { useSupplierPengiriman } from './useSupplierPengiriman'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  orderCard: 'card p-5',
  orderIdBadge: 'font-mono text-sm font-bold bg-gray-100 px-2 py-1 rounded',
  itemList: 'bg-gray-50 p-3 rounded-lg text-sm border border-gray-100',
  actionGroup: 'w-full md:w-48 shrink-0 flex flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-4',
  barcodeBox: 'border-2 border-dashed border-gray-300 p-8 rounded-xl bg-white mb-6 print-area mx-auto inline-block',
  modalFooter: 'flex gap-3 mt-6',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierShippingPage() {
  const { orders, isLoading, activeBarcode, setActiveBarcode, barcodeRef, markAsShipped, generateBarcode, handlePrint } = useSupplierPengiriman()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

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
            <div key={order.id} className={styles.orderCard}>
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={styles.orderIdBadge}>ID: {order.id.split('-')[0].toUpperCase()}</span>
                    <span className="badge badge-blue">Perlu Dikirim</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{order.customer?.full_name || 'Konsumen'}</p>
                    <p className="text-sm text-gray-600 flex items-start gap-1 mt-1">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-gray-400" />
                      {order.delivery_address || '-'}
                    </p>
                  </div>
                  <div className={styles.itemList}>
                    <p className="font-bold mb-1">Item Pesanan:</p>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {order.items?.map(item => <li key={item.id}>{Number(item.quantity)} {item.unit} - {item.product_name}</li>)}
                    </ul>
                  </div>
                </div>
                <div className={styles.actionGroup}>
                  <button onClick={() => generateBarcode(order.delivery_barcode)} className="btn btn-outline btn-full">Generate Barcode</button>
                  <button onClick={() => markAsShipped(order.id)} className="btn btn-primary btn-full">Tandai Dikirim</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Print / Barcode Modal */}
      {activeBarcode && (
        <div className="modal-overlay hide-print">
          <div className="modal max-w-lg text-center relative">
            <h2 className="text-xl font-bold mb-4">Barcode Pengiriman</h2>
            <p className="text-sm text-gray-500 mb-6">Cetak dan tempelkan barcode ini pada paket Anda. Konsumen wajib memindai barcode ini sebagai tanda terima.</p>
            <div className={styles.barcodeBox}>
              <svg ref={barcodeRef} />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setActiveBarcode(null)} className="flex-1 btn btn-ghost">Tutup</button>
              <button onClick={handlePrint} className="flex-1 btn btn-primary">
                <Printer className="w-5 h-5" /> Cetak Barcode
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; height: auto; border: none; }
          .hide-print { display: none !important; }
        }
      ` }} />
    </div>
  )
}

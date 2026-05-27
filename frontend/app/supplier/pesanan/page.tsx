'use client'

import { Loader2, PackageSearch, ArrowRight, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'
import { useSupplierPesanan } from './useSupplierPesanan'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  orderCard: 'card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4',
  orderId: 'font-mono text-sm font-semibold text-gray-600',
  detailLink: 'btn btn-outline whitespace-nowrap',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierOrdersPage() {
  const { orders, isLoading, error, hasStore, getStatusBadge } = useSupplierPesanan()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!hasStore) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center">
        <StoreIcon className="w-20 h-20 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h2>
        <p className="text-gray-500 max-w-md mb-8">Anda belum memiliki toko terdaftar. Daftarkan toko Anda untuk mulai mengelola pesanan pelanggan.</p>
        <Link href="/supplier/toko-saya" className="btn btn-primary">Daftarkan Toko</Link>
      </div>
    )
  }

  if (error) return <div className="text-center text-red-500 py-12">{error}</div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h1>
        <p className="text-gray-500 mt-1">Kelola pesanan yang masuk ke toko Anda.</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state py-16 bg-white rounded-xl border border-gray-200">
          <PackageSearch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">Belum ada pesanan</h3>
          <p className="text-gray-500 mt-2">Pesanan yang masuk akan muncul di sini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map(order => (
            <div key={order.id} className={styles.orderCard}>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</span>
                  {(() => {
                    const badge = getStatusBadge(order.status)
                    return (
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${badge.cls}`}>
                        {badge.label}
                      </span>
                    )
                  })()}
                </div>
                <div className="text-sm text-gray-600">
                  Total: <strong className="text-gray-900">Rp{order.total_price.toLocaleString('id-ID')}</strong>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Pembayaran: {order.payment_method.toUpperCase()} • {order.payment_status === 'paid' ? 'Lunas' : 'Belum Lunas'}
                </div>
              </div>
              <Link href={`/supplier/pesanan/${order.id}`} className={styles.detailLink}>
                Detail Pesanan <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

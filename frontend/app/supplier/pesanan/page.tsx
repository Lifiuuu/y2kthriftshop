'use client'

import { Loader2, PackageSearch, ArrowRight, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'
import { useSupplierPesanan } from './useSupplierPesanan'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  orderCard: 'bg-white rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(10,77,38,0.08)] transition-all duration-300 relative overflow-hidden group',
  orderId: 'font-mono text-sm font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg',
  detailLink: 'w-full md:w-auto px-6 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 relative overflow-hidden',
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
        <div className="flex flex-col gap-5">
          {orders.map(order => {
            const badge = getStatusBadge(order.status)
            const isPending = order.status === 'pending' || order.status === 'processing'
            return (
              <div key={order.id} className={styles.orderCard}>
                {isPending && <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 rounded-l-3xl"></div>}
                <div className="flex-1 pl-2">
                  <div className="flex items-center gap-3 mb-4">
                    <span className={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5 font-medium uppercase tracking-wider">Total Belanja</p>
                      <strong className="text-xl font-black text-slate-800">Rp{order.total_price.toLocaleString('id-ID')}</strong>
                    </div>
                    <div className="h-10 w-px bg-slate-200"></div>
                    <div>
                      <p className="text-xs text-slate-500 mb-0.5 font-medium uppercase tracking-wider">Pembayaran</p>
                      <p className="text-sm font-semibold text-slate-700">
                        {order.payment_method.toUpperCase()} • <span className={order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}>{order.payment_status === 'paid' ? 'Lunas' : 'Belum Lunas'}</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="w-full md:w-auto shrink-0 mt-4 md:mt-0">
                  <Link href={`/supplier/pesanan/${order.id}`} className={`${styles.detailLink} ${isPending ? 'bg-[var(--green-nature)] hover:bg-[#11733a] text-white shadow-lg shadow-green-900/20 active:scale-95 group-hover:pr-10' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>
                    <span>{isPending ? 'Proses Pesanan' : 'Detail Pesanan'}</span>
                    <ArrowRight className={`w-5 h-5 transition-all ${isPending ? 'absolute right-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1' : ''}`} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

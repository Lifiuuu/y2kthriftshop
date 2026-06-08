'use client'

import { Loader2, PackageSearch, Store as StoreIcon, Eye, MapPin } from 'lucide-react'
import Link from 'next/link'
import { getSupplierGrossIncome } from '@/lib/orderPricing'
import { useSupplierPesanan, TabKey } from './useSupplierPesanan'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

// ── Page ──────────────────────────────────────────────────────────────────────

const TABS: { key: TabKey; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum_bayar', label: 'Belum Bayar' },
  { key: 'dikemas', label: 'Dikemas' },
  { key: 'dikirim', label: 'Dikirim' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
]

export default function SupplierOrdersPage() {
  const { filteredOrders, isLoading, error, hasStore, getStatusBadge, activeTab, setActiveTab, counts } = useSupplierPesanan()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!hasStore) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center">
        <StoreIcon className="w-20 h-20 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h2>
        <p className="text-gray-500 max-w-md mb-8">Anda belum memiliki toko terdaftar. Daftarkan toko Anda untuk mulai mengelola pesanan pelanggan.</p>
        <Link href="/supplier/toko" className="btn btn-primary">Daftarkan Toko</Link>
      </div>
    )
  }

  if (error) return <div className="text-center text-red-500 py-12">{error}</div>

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/supplier" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h1>
          <p className="text-gray-500 mt-1">Kelola pesanan yang masuk ke toko Anda.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex overflow-x-auto hide-scrollbar gap-2 pb-2">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
            }`}
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span className={`px-2 py-0.5 rounded-lg text-xs ${activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="empty-state py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <PackageSearch className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">Tidak ada pesanan</h3>
          <p className="text-slate-500 mt-2">Tidak ditemukan pesanan untuk kategori ini.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID Pesanan & Tanggal</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pelanggan</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Total & Pembayaran</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map(order => {
                  const badge = getStatusBadge(order)
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-800">#{order.id.slice(0, 8).toUpperCase()}</div>
                        <div className="text-xs text-slate-500 mt-1">{format(new Date(order.created_at || Date.now()), 'dd MMM yyyy, HH:mm', { locale: id })}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-slate-800">{order.customer?.full_name || 'Pembeli'}</span>
                          <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {order.delivery_address || '-'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-black text-slate-800">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(getSupplierGrossIncome(order))}</div>
                        <div className={`text-xs font-bold mt-1 ${order.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {order.payment_status === 'paid' ? 'LUNAS' : 'BELUM LUNAS'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/supplier/pesanan/${order.id}`} className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors tooltip-trigger relative">
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

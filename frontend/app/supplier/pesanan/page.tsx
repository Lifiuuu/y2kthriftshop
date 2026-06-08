'use client'

import { Loader2, PackageSearch, Store as StoreIcon, Eye, MapPin, ArrowLeft } from 'lucide-react'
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

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  if (!hasStore) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-[#EAE5D9] text-center shadow-sm px-4">
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6 border border-amber-100">
          <StoreIcon className="w-8 h-8 text-amber-600" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-[#1A3626] mb-3">Akses Distribusi Ditolak</h2>
        <p className="text-[#1A3626]/60 max-w-md mb-8 font-medium text-sm leading-relaxed">Profil usaha Anda belum lengkap. Daftarkan profil Anda untuk mulai menerima dan mengelola pesanan komoditas.</p>
        <Link href="/supplier/toko" className="px-8 py-3 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold shadow-md hover:bg-amber-600 transition-colors">
          Lengkapi Profil Produsen
        </Link>
      </div>
    )
  }

  if (error) return <div className="text-center text-red-500 py-12 font-bold">{error}</div>

  return (
    <div className="font-sans">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/supplier/dashboard" className="p-3 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Manajemen Distribusi</h1>
          <p className="text-[#1A3626]/60 mt-1 font-medium text-sm">Kelola proses logistik dari pesanan yang masuk ke lahan Anda.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex overflow-x-auto hide-scrollbar gap-3 pb-2">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all shadow-sm border ${
              activeTab === tab.key
                ? 'bg-[#1A3626] text-[#F4EFE6] border-[#1A3626]'
                : 'bg-white text-[#1A3626] border-[#EAE5D9] hover:border-amber-400 hover:text-amber-600'
            }`}
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${activeTab === tab.key ? 'bg-amber-600 text-[#F4EFE6]' : 'bg-[#FAFAF8] text-[#1A3626]/50 border border-[#EAE5D9]'}`}>
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm text-center">
          <div className="w-20 h-20 bg-[#FAFAF8] rounded-full flex items-center justify-center mb-5 border border-[#EAE5D9]">
            <PackageSearch className="w-8 h-8 text-[#1A3626]/30" />
          </div>
          <h3 className="text-xl font-serif font-bold text-[#1A3626]">Tidak Ada Distribusi</h3>
          <p className="text-[#1A3626]/50 mt-2 font-medium text-sm">Tidak ditemukan catatan pesanan pada kategori logistik ini.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                  <th className="px-6 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">ID Logistik & Tanggal</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">Pihak Penerima</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">Sirkulasi Finansial</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">Status Logistik</th>
                  <th className="px-6 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5D9]">
                {filteredOrders.map(order => {
                  const badge = getStatusBadge(order)
                  return (
                    <tr key={order.id} className="hover:bg-[#FAFAF8] transition-colors group">
                      <td className="px-6 py-5">
                        <div className="text-sm font-bold text-[#1A3626]">#{order.id.slice(0, 8).toUpperCase()}</div>
                        <div className="text-xs text-[#1A3626]/50 mt-1.5 font-medium">{format(new Date(order.created_at || Date.now()), 'dd MMM yyyy, HH:mm', { locale: id })}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1.5">
                          <span className="font-bold text-[#1A3626] text-sm">{order.customer?.full_name || 'Mitra B2B'}</span>
                          <span className="text-[10px] text-[#1A3626]/60 flex items-start gap-1 max-w-[200px] leading-tight font-medium uppercase tracking-wider">
                            <MapPin className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" /> 
                            <span className="truncate" title={order.delivery_address || '-'}>{order.delivery_address || '-'}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-base font-serif font-bold text-amber-600">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(getSupplierGrossIncome(order))}</div>
                        <div className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${order.payment_status === 'paid' ? 'text-[#1A3626]' : 'text-amber-600'}`}>
                          {order.payment_status === 'paid' ? '✔ LUNAS' : '⏳ TERTUNDA'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-4 py-1.5 text-[10px] uppercase tracking-widest font-bold rounded-full whitespace-nowrap shadow-sm border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link href={`/supplier/pesanan/${order.id}`} className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#EAE5D9] text-[#1A3626] hover:border-amber-400 hover:text-amber-600 hover:shadow-md transition-all shadow-sm">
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

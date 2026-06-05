'use client'

import { Package, ListOrdered, Bell, Loader2, Store as StoreIcon, ShieldCheck, Leaf, Sprout, Truck, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useSupplierDashboard } from './useSupplierDashboard'
import BalanceWidget from '@/components/BalanceWidget'

const SalesChart = dynamic(() => import('@/components/SalesChart').then(m => ({ default: m.SalesChart })), {
  ssr: false,
  loading: () => <div className="w-full h-[220px] bg-slate-50 rounded-2xl animate-pulse border border-slate-100" />,
})

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  noStoreCard: 'flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center',
  statGrid: 'grid grid-cols-1 md:grid-cols-3 gap-6 mb-8',
  panelGrid: 'grid grid-cols-1 md:grid-cols-2 gap-6',
  statIconWrap: (color: string) => `p-2 bg-${color}-50 text-${color}-600 rounded-lg`,
  verifiedBanner: 'relative overflow-hidden p-6 bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-100 rounded-3xl flex flex-col md:flex-row items-center gap-4',
  pendingBanner: 'relative overflow-hidden p-6 bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-100 rounded-3xl flex flex-col md:flex-row items-center gap-4',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierDashboard() {
  const { profile, store, salesData, isLoading } = useSupplierDashboard()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>

  if (!store) {
    return (
      <div className={styles.noStoreCard}>
        <StoreIcon className="w-20 h-20 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Toko</h2>
        <p className="text-gray-500 max-w-md mb-8">Daftarkan toko Anda untuk mulai berjualan dan mengelola pesanan.</p>
        <Link href="/supplier/toko" className="btn btn-primary">Daftarkan Toko Sekarang</Link>
      </div>
    )
  }

  // Get current month's revenue (if any) or 0
  const currentMonthRevenue = salesData?.months?.[salesData.months.length - 1]?.revenue || 0

  return (
    <div>
      <div className="mb-10 p-8 md:p-12 rounded-[2rem] bg-[#0A4D26] relative overflow-hidden shadow-2xl shadow-emerald-900/10 group">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\' fill=\'%23ffffff\' fill-opacity=\'0.04\'/%3E%3C/g%3E%3C/svg%3E')] mix-blend-overlay pointer-events-none"></div>
        <Leaf className="absolute -right-10 -bottom-10 w-[24rem] h-[24rem] text-emerald-300 opacity-10 transform -rotate-12 group-hover:rotate-0 group-hover:scale-110 transition-all duration-1000 ease-out pointer-events-none" />
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-gradient-to-bl from-emerald-400/20 via-transparent to-transparent rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 group-hover:scale-105 transition-transform duration-1000 ease-out"></div>
        <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-gradient-to-tr from-[#E67E22]/10 via-transparent to-transparent rounded-full blur-3xl transform -translate-x-1/4 translate-y-1/4 group-hover:scale-110 transition-transform duration-1000 ease-out"></div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-3 text-white tracking-tight">
              Dashboard Pemasok
            </h1>
            <p className="text-emerald-100/90 text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
              Selamat datang kembali, <span className="text-white font-bold">{profile?.full_name}</span>. Pantau performa dan kelola bisnis Anda dengan mudah.
            </p>
          </div>
          {!store.verified && (
            <div className="hidden md:flex flex-col items-end">
              <div className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg shadow-amber-500/20">
                <ShieldCheck className="w-4 h-4" /> Verifikasi Tertunda
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.statGrid}>
        {/* Active Orders Card */}
        <div className="relative bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden group hover:shadow-[0_12px_40px_rgb(59,130,246,0.12)] hover:-translate-y-1 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          <Truck className="absolute -right-4 -bottom-4 w-32 h-32 text-blue-500 opacity-[0.04] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-all duration-300">
                <ListOrdered className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest group-hover:text-blue-500 transition-colors">Pesanan Aktif</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-1">
                <h2 className="text-5xl font-black text-slate-800 tracking-tighter">{salesData?.active_orders || 0}</h2>
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-1">Pesanan</span>
              </div>
              <p className="text-sm text-slate-500 font-medium">Menunggu diproses & dikirim</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
        </div>

        {/* Total Products Card */}
        <div className="relative bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden group hover:shadow-[0_12px_40px_rgb(230,126,34,0.12)] hover:-translate-y-1 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          <Sprout className="absolute -right-4 -bottom-4 w-32 h-32 text-[var(--amber-sun)] opacity-[0.05] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-amber-500/30 transition-all duration-300">
                <Package className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest group-hover:text-amber-500 transition-colors">Total Produk</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-1">
                <h2 className="text-5xl font-black text-slate-800 tracking-tighter">{salesData?.total_products || 0}</h2>
                <span className="text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full mb-1">Produk</span>
              </div>
              <p className="text-sm text-slate-500 font-medium">Tayang di katalog publik</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-[var(--amber-sun)] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
        </div>

        {/* This Month's Revenue Card */}
        <div className="relative bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 overflow-hidden group hover:shadow-[0_12px_40px_rgb(16,185,129,0.12)] hover:-translate-y-1 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
          <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-emerald-500 opacity-[0.04] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-500/30 transition-all duration-300">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest group-hover:text-emerald-500 transition-colors">Pendapatan Bulan Ini</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-1">
                <h2 className="text-4xl font-black text-slate-800 tracking-tighter truncate">
                  Rp{new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(currentMonthRevenue) / 1000)}k
                </h2>
              </div>
              <p className="text-sm text-slate-500 font-medium">Total pendapatan kotor</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-emerald-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Sales Chart Panel */}
        <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-shadow duration-300 col-span-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Tren Penjualan (6 Bulan Terakhir)
            </h3>
          </div>
          <p className="text-sm text-slate-500 mb-6">Analisis performa pendapatan dan volume pesanan toko Anda.</p>
          
          <SalesChart data={salesData?.months || []} />
        </div>

        {/* Notifications Panel */}
        <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-shadow duration-300">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              Notifikasi Terbaru
              <span className="relative flex h-2.5 w-2.5 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </h3>
          </div>
          <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 text-slate-300 shadow-sm">
              <Bell className="w-8 h-8" />
            </div>
            <p className="text-slate-500 font-medium">Belum ada notifikasi baru hari ini.</p>
          </div>
        </div>
        
        {/* Balance Widget */}
        <div className="col-span-1 lg:col-span-2">
          <BalanceWidget />
        </div>

      </div>
    </div>
  )
}

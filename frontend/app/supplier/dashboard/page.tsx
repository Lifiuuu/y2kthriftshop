'use client'

import { Package, ListOrdered, Bell, Loader2, Store as StoreIcon, ShieldCheck, Leaf, Sprout, Truck, TrendingUp, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useSupplierDashboard } from './useSupplierDashboard'
import BalanceWidget from '@/components/BalanceWidget'

const SalesChart = dynamic(() => import('@/components/SalesChart').then(m => ({ default: m.SalesChart })), {
  ssr: false,
  loading: () => <div className="w-full h-[220px] bg-[#F4EFE6] rounded-2xl animate-pulse border border-[#EAE5D9]" />,
})

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  noStoreCard: 'flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-[#EAE5D9] text-center shadow-sm',
  statGrid: 'grid grid-cols-1 md:grid-cols-3 gap-6 mb-8',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierDashboard() {
  const { profile, store, salesData, isLoading } = useSupplierDashboard()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  if (!store) {
    return (
      <div className={styles.noStoreCard}>
        <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6 border border-[#EAE5D9]">
          <StoreIcon className="w-10 h-10 text-[#1A3626]/40" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-[#1A3626] mb-3">Belum Ada Profil Produsen</h2>
        <p className="text-[#1A3626]/60 max-w-md mb-8 text-sm leading-relaxed">Daftarkan profil kebun, lahan, atau tambak Anda untuk mulai memasarkan komoditas dan menerima pesanan dari mitra.</p>
        <Link href="/supplier/toko" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md flex items-center gap-2">
          Daftarkan Profil Sekarang <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  // Get current month's revenue (if any) or 0
  const currentMonthRevenue = salesData?.months?.[salesData.months.length - 1]?.revenue || 0

  return (
    <div className="font-sans">
      <div className="mb-10 p-8 md:p-12 rounded-[2rem] bg-[#1A3626] relative overflow-hidden shadow-xl border border-[#2A4A38] group">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <img src="/logo.jpeg" alt="" className="absolute -right-10 -bottom-10 w-[24rem] h-[24rem] opacity-[0.05] transform -rotate-12 group-hover:rotate-0 group-hover:scale-110 transition-all duration-1000 ease-out pointer-events-none object-contain rounded-full" />
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-amber-600/10 rounded-full blur-[100px] transform translate-x-1/3 -translate-y-1/3 group-hover:scale-105 transition-transform duration-1000 ease-out"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 !text-[#F4EFE6] tracking-tight">
              Dashboard Suplier
            </h1>
            <p className="text-[#F4EFE6]/70 text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
              Selamat datang kembali, <span className="text-amber-500 font-serif font-bold">{profile?.full_name}</span>. Pantau performa dan kelola distribusi komoditas Anda.
            </p>
          </div>
          {!store.verified && (
            <div className="flex flex-col md:items-end">
              <div className="bg-amber-600 text-[#F4EFE6] text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-lg border border-amber-500/30">
                <ShieldCheck className="w-4 h-4" /> Verifikasi Tertunda
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Balance Widget moved under header */}
      <div className="mb-10">
        <BalanceWidget />
      </div>

      <div className={styles.statGrid}>
        {/* Active Orders Card */}
        <div className="relative bg-white rounded-[2rem] p-8 shadow-sm border border-[#EAE5D9] overflow-hidden group hover:shadow-xl hover:border-amber-200 transition-all duration-300">
          <Truck className="absolute -right-4 -bottom-4 w-32 h-32 text-[#1A3626] opacity-[0.03] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 flex items-center justify-center bg-[#FAFAF8] text-[#1A3626] rounded-xl border border-[#EAE5D9] group-hover:bg-[#1A3626] group-hover:text-[#F4EFE6] transition-all duration-300">
                <ListOrdered className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest group-hover:text-amber-600 transition-colors">Pesanan Aktif</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-5xl font-serif font-bold text-[#1A3626] tracking-tight">{salesData?.active_orders || 0}</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A3626] bg-[#F4EFE6] px-3 py-1.5 rounded-full mb-1 border border-[#EAE5D9]">Pesanan</span>
              </div>
              <p className="text-sm text-[#1A3626]/50 font-medium">Menunggu logistik & pengiriman</p>
            </div>
          </div>
        </div>

        {/* Total Products Card */}
        <div className="relative bg-white rounded-[2rem] p-8 shadow-sm border border-[#EAE5D9] overflow-hidden group hover:shadow-xl hover:border-amber-200 transition-all duration-300">
          <Sprout className="absolute -right-4 -bottom-4 w-32 h-32 text-amber-600 opacity-[0.03] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 flex items-center justify-center bg-[#FAFAF8] text-[#1A3626] rounded-xl border border-[#EAE5D9] group-hover:bg-[#1A3626] group-hover:text-[#F4EFE6] transition-all duration-300">
                <Package className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest group-hover:text-amber-600 transition-colors">Total Komoditas</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-5xl font-serif font-bold text-[#1A3626] tracking-tight">{salesData?.total_products || 0}</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A3626] bg-[#F4EFE6] px-3 py-1.5 rounded-full mb-1 border border-[#EAE5D9]">Produk</span>
              </div>
              <p className="text-sm text-[#1A3626]/50 font-medium">Tayang di etalase publik</p>
            </div>
          </div>
        </div>

        {/* This Month's Revenue Card */}
        <div className="relative bg-[#FAFAF8] rounded-[2rem] p-8 shadow-sm border border-[#EAE5D9] overflow-hidden group hover:shadow-xl hover:border-amber-200 transition-all duration-300">
          <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-[#1A3626] opacity-[0.03] transform group-hover:scale-110 group-hover:-translate-x-2 transition-all duration-500 pointer-events-none" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 flex items-center justify-center bg-white text-[#1A3626] rounded-xl border border-[#EAE5D9] group-hover:bg-[#1A3626] group-hover:text-[#F4EFE6] transition-all duration-300">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest group-hover:text-amber-600 transition-colors">Pendapatan Bulan Ini</p>
            </div>
            <div>
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-4xl font-serif font-bold text-amber-600 tracking-tight truncate">
                  Rp{new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(currentMonthRevenue) / 1000)}k
                </h2>
              </div>
              <p className="text-sm text-[#1A3626]/50 font-medium">Total nilai sirkulasi komoditas</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Sales Chart Panel */}
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-[#EAE5D9] hover:shadow-xl transition-shadow duration-300 col-span-1">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xl font-serif font-bold text-[#1A3626] flex items-center gap-2">
              Tren Distribusi (6 Bulan Terakhir)
            </h3>
          </div>
          <p className="text-sm text-[#1A3626]/60 mb-8 leading-relaxed">Analisis performa pendapatan dan volume penyerapan hasil bumi Anda.</p>
          
          <SalesChart data={salesData?.months || []} />
        </div>

        {/* Notifications Panel */}
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-[#EAE5D9] hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-serif font-bold text-[#1A3626] flex items-center gap-2">
              Pembaruan Terbaru
              <span className="relative flex h-2.5 w-2.5 ml-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
            </h3>
          </div>
          <div className="flex flex-col items-center justify-center py-20 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-5 text-amber-600 border border-[#EAE5D9] shadow-sm">
              <Bell className="w-6 h-6" />
            </div>
            <p className="text-[#1A3626]/50 font-medium text-sm">Belum ada pembaruan logistik hari ini.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

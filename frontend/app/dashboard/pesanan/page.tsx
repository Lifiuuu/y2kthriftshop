'use client'

import { Store, ChevronRight, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useOrderList, TABS } from './useOrderList'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'

export const dynamic = 'force-dynamic';

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  tabBar: 'bg-white rounded-full shadow-sm border border-[#EAE5D9] overflow-hidden mb-8 p-1.5',
  tabBarInner: 'flex overflow-x-auto hide-scrollbar gap-2',
  tab: (active: boolean) =>
    `whitespace-nowrap px-6 py-3 text-sm font-bold rounded-full transition-all duration-300 ${
      active
        ? 'bg-[#1A3626] text-[#F4EFE6] shadow-md'
        : 'bg-transparent text-[#1A3626]/50 hover:text-amber-600 hover:bg-[#F4EFE6]'
    }`,
  orderCard: 'bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-[#EAE5D9] hover:shadow-xl transition-all duration-300 relative overflow-hidden group',
  orderCardHeader: 'flex flex-col md:flex-row md:items-center justify-between border-b border-[#EAE5D9] pb-5 mb-5 gap-4',
  detailLink: 'flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-[#F4EFE6] text-[#1A3626] hover:bg-[#1A3626] hover:text-[#F4EFE6] transition-all duration-300 rounded-full font-bold text-sm shadow-sm active:scale-95 border border-[#EAE5D9]',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OrderListPage() {
  const { activeTab, setActiveTab, filteredOrders, isLoading, getStatusBadge } = useOrderList()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  return (
    <div className="max-w-4xl mx-auto pb-12 font-sans">
      
      {/* Premium Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/20 rounded-full -translate-y-1/3 translate-x-1/3 blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 text-[#F4EFE6]">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard" className="p-2 bg-[#F4EFE6]/10 rounded-full text-[#F4EFE6] hover:bg-[#F4EFE6]/20 transition-colors shrink-0 backdrop-blur-sm border border-[#F4EFE6]/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] uppercase tracking-[0.2em] font-bold rounded-full border border-amber-500/30 backdrop-blur-md">
              <Package className="w-3.5 h-3.5" /> Logistik
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-3 !text-[#F4EFE6]">Pesanan Saya</h1>
          <p className="text-[#F4EFE6]/70 font-medium max-w-md">Lacak status pesanan dan riwayat pembelanjaan hasil bumi Anda secara real-time.</p>
        </div>
      </div>

      <div className={styles.tabBar}>
        <div className={styles.tabBarInner}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={styles.tab(activeTab === tab)}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center py-20 text-amber-600 font-bold animate-pulse">Memuat riwayat pesanan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm text-[#1A3626]">
            <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-10 h-10 text-amber-600 opacity-80" />
            </div>
            <p className="font-serif font-bold text-2xl text-[#1A3626] mb-2">Belum ada pesanan</p>
            <p className="text-sm text-[#1A3626]/60">Tidak ada pesanan yang sesuai dengan status ini.</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className={styles.orderCard}>
              <div className={styles.orderCardHeader}>
              {/* Store name + Chat button */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 font-serif font-bold text-[#1A3626] text-xl">
                  <div className="w-10 h-10 rounded-full bg-[#1A3626] flex items-center justify-center border border-[#EAE5D9]">
                    <Store className="w-5 h-5 text-[#F4EFE6]" />
                  </div>
                  {order.store?.store_name || 'Toko tidak diketahui'}
                </div>
                {userId && order.store_id && (
                  <ChatButton
                    storeId={order.store_id}
                    userId={userId}
                    variant="compact"
                  />
                )}
              </div>
                {(() => {
                  const badge = getStatusBadge(order)
                  if (!badge) return null
                  const Icon = badge.icon === 'clock' ? Clock
                    : badge.icon === 'xcircle' ? XCircle
                    : badge.icon === 'package' ? Package
                    : badge.icon === 'truck' ? Truck
                    : CheckCircle
                  return (
                    <span className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border ${
                      badge.colorClass.includes('yellow') ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                      badge.colorClass.includes('blue') ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                      badge.colorClass.includes('green') ? 'bg-[#1A3626]/10 text-[#1A3626] border-[#1A3626]/20' : 
                      'bg-[#F4EFE6] text-[#1A3626]/60 border-[#EAE5D9]'
                    }`}>
                      <Icon className="w-4 h-4" /> {badge.label}
                    </span>
                  )
                })()}
              </div>

              {order.items && order.items.length > 0 && (
                <div className="flex items-start gap-6 mb-6 pb-6 border-b border-[#EAE5D9]">
                  <div className="w-24 h-24 bg-[#F4EFE6] rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-[#EAE5D9] relative group-hover:shadow-md transition-all">
                    {order.items[0].product?.image_url ? (
                      <img src={order.items[0].product.image_url} alt={order.items[0].product_name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                    ) : (
                      <span className="text-3xl opacity-30">📦</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                    <h3 className="font-serif font-bold text-[#1A3626] text-lg truncate mb-2">{order.items[0].product_name}</h3>
                    <p className="text-sm text-[#1A3626]/60 font-medium">
                      {Number(order.items[0].quantity)} x <span className="font-serif font-bold text-amber-600">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(order.items[0].unit_price))}</span>
                    </p>
                    {order.items.length > 1 && (
                      <p className="text-[10px] uppercase tracking-widest text-amber-700 mt-3 font-bold bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full inline-block w-max">
                        + {order.items.length - 1} produk lainnya
                      </p>
                    )}
                  </div>
                </div>
              )}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="flex-1 p-5 bg-[#FAFAF8] rounded-2xl w-full md:w-auto border border-[#EAE5D9]">
                    <p className="text-[10px] text-[#1A3626]/40 font-bold uppercase tracking-widest mb-1">Total Tagihan</p>
                    <p className="text-2xl font-serif font-bold text-[#1A3626] leading-none">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(order.total_price))}</p>
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <Link href={`/dashboard/pesanan/${order.id}`} className={styles.detailLink}>
                      Lihat Rincian <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

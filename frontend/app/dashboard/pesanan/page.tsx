'use client'

import { Store, ChevronRight, Package, Truck, CheckCircle, Clock, XCircle, Gavel, CreditCard, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useOrderList, TABS, SOURCE_TABS } from './useOrderList'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'
import { Order } from '@/lib/api'

export const dynamic = 'force-dynamic';

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  // Task 4.1: Source tab bar
  sourceBar: 'flex gap-2 mb-6',
  sourceTab: (active: boolean) =>
    `px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 border ${active
      ? 'bg-[#1A3626] text-[#F4EFE6] shadow-md border-[#1A3626]'
      : 'bg-white text-[#1A3626]/50 hover:text-amber-600 hover:bg-[#F4EFE6] border-[#EAE5D9]'
    }`,
  tabBar: 'bg-white rounded-full shadow-sm border border-[#EAE5D9] overflow-hidden mb-8 p-1.5',
  tabBarInner: 'flex overflow-x-auto hide-scrollbar gap-2',
  tab: (active: boolean) =>
    `whitespace-nowrap px-6 py-3 text-sm font-bold rounded-full transition-all duration-300 ${active
      ? 'bg-[#F4EFE6] text-[#1A3626] shadow-sm'
      : 'text-[#1A3626]/50 hover:text-[#1A3626] hover:bg-[#F4EFE6]/50'
    }`,
  orderCard: 'bg-white border border-[#EAE5D9] rounded-[2rem] p-6 md:p-8 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all relative overflow-hidden',
  orderCardHeader: 'flex flex-col md:flex-row md:items-center justify-between border-b border-[#EAE5D9] pb-5 mb-5 gap-4',
  detailLink: 'flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-[#F4EFE6] text-[#1A3626] hover:bg-[#1A3626] hover:text-[#F4EFE6] transition-all duration-300 rounded-full font-bold text-sm shadow-sm active:scale-95 border border-[#EAE5D9]',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Auction Order Card ────────────────────────────────────────────────────────
// Task 4.2–4.7: Dedicated card for auction orders that does NOT render order.items

function AuctionOrderCard({ order, userId, getStatusBadge }: { order: Order; userId: string; getStatusBadge: (order: Order) => any }) {
  const ps = order.payment_status

  // Payment status badge
  const paymentBadge = (() => {
    if (order.status === 'komplain')
      return <span className="flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest bg-orange-50 text-orange-700 border border-orange-200"><AlertCircle className="w-4 h-4" /> Dana Ditahan</span>
    if (order.status === 'refunded')
      return <span className="flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest bg-red-50 text-red-700 border border-red-200"><XCircle className="w-4 h-4" /> Dana Dikembalikan</span>
    if (ps === 'unpaid')
      return <span className="flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-4 h-4" /> Menunggu Pembayaran</span>
    if (ps === 'paid')
      return <span className="flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle className="w-4 h-4" /> Lunas ✓</span>
    return null
  })()

  // Logistic status badge
  const logisticBadge = (() => {
    const badge = getStatusBadge(order)
    if (!badge) return null
    const Icon = badge.icon === 'clock' ? Clock
      : badge.icon === 'xcircle' ? XCircle
        : badge.icon === 'package' ? Package
          : badge.icon === 'truck' ? Truck
            : badge.icon === 'alertcircle' ? AlertCircle
              : CheckCircle
    return (
      <span className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border ${badge.colorClass.includes('yellow') || badge.colorClass.includes('orange') ? 'bg-amber-50 text-amber-700 border-amber-200' :
          badge.colorClass.includes('blue') || badge.colorClass.includes('purple') ? 'bg-blue-50 text-blue-700 border-blue-200' :
            badge.colorClass.includes('green') ? 'bg-[#1A3626]/10 text-[#1A3626] border-[#1A3626]/20' :
              'bg-[#F4EFE6] text-[#1A3626]/60 border-[#EAE5D9]'
        }`}>
        <Icon className="w-4 h-4" /> {badge.label}
      </span>
    )
  })()

  return (
    <div className={styles.orderCard}>
      {/* Auction shimmer accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-amber-600 rounded-l-[2rem]" />

      <div className={styles.orderCardHeader}>
        {/* Store name + Chat */}
        <div className="flex items-center gap-4 pl-3">
          <div className="flex items-center gap-3 font-serif font-bold text-[#1A3626] text-xl">
            <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center">
              <Gavel className="w-5 h-5 text-white" />
            </div>
            {order.store?.store_name || 'Toko tidak diketahui'}
          </div>
          {userId && order.store_id && (
            <ChatButton storeId={order.store_id} userId={userId} variant="compact" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3 md:mt-0">
          {logisticBadge}
          {paymentBadge}
        </div>
      </div>

      {/* Bid Details */}
      {order.bid && order.bid.request && (
        <div className="flex items-start gap-6 mb-6 pl-3 pb-6 border-b border-[#EAE5D9]">
          <div className="w-16 h-16 bg-[#F4EFE6] rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-[#EAE5D9]">
            <span className="text-2xl opacity-40">⚖️</span>
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
            <h3 className="font-serif font-bold text-[#1A3626] text-lg truncate mb-1">{order.bid.request.item_name}</h3>
            <p className="text-sm text-[#1A3626]/60 font-medium">
              Kebutuhan: {order.bid.request.volume} • Harga Bid: <span className="font-serif font-bold text-amber-600">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(order.bid.bid_price))}</span>
            </p>
          </div>
        </div>
      )}

      {/* Info Row */}
      <div className="grid grid-cols-1 mb-6 pl-3">
        <div className="p-4 bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9]">
          <p className="text-[10px] text-[#1A3626]/40 font-bold uppercase tracking-widest mb-1">Total Tagihan</p>
          <p className="text-xl font-serif font-bold text-[#1A3626]">{formatRupiah(Number(order.total_price))}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 pl-3">
        {/* Task 4.4: Bayar button when unpaid and payment_url exists */}
        {ps === 'unpaid' && order.payment_url && (
          <button
            onClick={() => window.open(order.payment_url!, '_blank')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold text-sm shadow-md transition-all active:scale-95"
          >
            <CreditCard className="w-4 h-4" /> Bayar Sekarang
          </button>
        )}
        {/* Task 4.7: Lihat Detail */}
        <Link href={`/dashboard/pesanan/${order.id}`} className={styles.detailLink}>
          Lihat Detail <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OrderListPage() {
  const {
    activeSource, setActiveSource,
    activeTab, setActiveTab,
    filteredOrders,
    isLoading,
    getStatusBadge,
    counts,
  } = useOrderList()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  return (
    <div className="max-w-4xl mx-auto pb-12 font-sans">

      {/* Premium Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/20 rounded-full -translate-y-1/3 translate-x-1/3 blur-3xl pointer-events-none" />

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

      {/* Task 4.1: Source Category Tabs — Reguler vs Lelang */}
      <div className={styles.sourceBar}>
        {SOURCE_TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSource(key)}
            className={styles.sourceTab(activeSource === key)}
          >
            {key === 'lelang' && <Gavel className="w-4 h-4 inline mr-1.5 -mt-0.5" />}
            {label}
          </button>
        ))}
      </div>

      {/* Task 3.4: Status sub-tabs — now for both reguler and lelang */}
      <div className={styles.tabBar}>
        <div className={styles.tabBarInner}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`${styles.tab(activeTab === tab)} flex items-center gap-2`}>
              {tab}
              {counts[tab] > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${activeTab === tab ? 'bg-amber-600 text-[#F4EFE6]' : 'bg-[#EAE5D9] text-[#1A3626]/60'}`}>
                  {counts[tab]}
                </span>
              )}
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
              {activeSource === 'lelang'
                ? <Gavel className="w-10 h-10 text-amber-600 opacity-80" />
                : <Package className="w-10 h-10 text-amber-600 opacity-80" />}
            </div>
            <p className="font-serif font-bold text-2xl text-[#1A3626] mb-2">
              {activeSource === 'lelang' ? 'Belum ada pesanan lelang' : 'Belum ada pesanan'}
            </p>
            <p className="text-sm text-[#1A3626]/60">
              {activeSource === 'lelang'
                ? 'Pesanan dari lelang yang Anda menangkan akan muncul di sini.'
                : 'Tidak ada pesanan yang sesuai dengan status ini.'}
            </p>
            {activeSource === 'lelang' && (
              <Link href="/dashboard/lelang" className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm hover:bg-amber-600 transition-all">
                <Gavel className="w-4 h-4" /> Lihat Bursa Lelang
              </Link>
            )}
          </div>
        ) : activeSource === 'lelang' ? (
          // Task 4.2: Render auction order cards (no order.items)
          filteredOrders.map(order => (
            <AuctionOrderCard key={order.id} order={order} userId={userId} getStatusBadge={getStatusBadge} />
          ))
        ) : (
          // Regular order cards (unchanged)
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
                    <ChatButton storeId={order.store_id} userId={userId} variant="compact" />
                  )}
                </div>
                <div className="flex flex-row items-center gap-2">
                  {(() => {
                    if (order.status === 'cancelled') return null;
                    if (order.payment_method === 'cod') {
                      if (order.payment_status === 'paid') {
                        return <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">Lunas (COD)</span>
                      }
                      return <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200">Siapkan Pembayaran (COD)</span>
                    } else {
                      if (order.payment_status === 'paid') {
                        return <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">Lunas</span>
                      }
                      return <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-200">Belum Bayar</span>
                    }
                  })()}
                  {(() => {
                    const badge = getStatusBadge(order)
                    if (!badge) return null
                    const Icon = badge.icon === 'clock' ? Clock
                      : badge.icon === 'xcircle' ? XCircle
                        : badge.icon === 'package' ? Package
                          : badge.icon === 'truck' ? Truck
                            : CheckCircle
                    return (
                      <span className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border ${badge.colorClass.includes('yellow') || badge.colorClass.includes('orange') ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          badge.colorClass.includes('blue') ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            badge.colorClass.includes('green') ? 'bg-[#1A3626]/10 text-[#1A3626] border-[#1A3626]/20' :
                              'bg-[#F4EFE6] text-[#1A3626]/60 border-[#EAE5D9]'
                        }`}>
                        <Icon className="w-4 h-4" /> {badge.label}
                      </span>
                    )
                  })()}
                </div>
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

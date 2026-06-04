'use client'

import { Store, ChevronRight, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useOrderList, TABS } from './useOrderList'
import { useAuth } from '@/contexts/AuthContext'
import { ChatButton } from '@/components/ChatButton'

export const dynamic = 'force-dynamic';

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  tabBar: 'bg-white/60 backdrop-blur-md rounded-[2rem] shadow-sm border border-emerald-50 overflow-hidden mb-8 p-1.5',
  tabBarInner: 'flex overflow-x-auto hide-scrollbar gap-2',
  tab: (active: boolean) =>
    `whitespace-nowrap px-6 py-3 text-sm font-bold rounded-[1.5rem] transition-all duration-300 ${
      active
        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
        : 'bg-transparent text-slate-500 hover:text-emerald-700 hover:bg-emerald-50'
    }`,
  orderCard: 'glass-panel bg-white p-6 md:p-8 rounded-[2rem] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border-0 hover:shadow-lg transition-all duration-300 relative overflow-hidden group',
  orderCardHeader: 'flex flex-col md:flex-row md:items-center justify-between border-b border-gray-50 pb-5 mb-5 gap-3',
  detailLink: 'flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all duration-300 rounded-xl font-bold text-sm shadow-sm hover:shadow-emerald-500/30 active:scale-95',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OrderListPage() {
  const { activeTab, setActiveTab, filteredOrders, isLoading, getStatusBadge } = useOrderList()
  const { session } = useAuth()
  const userId = session?.user?.id ?? ''

  return (
      <div className="max-w-4xl mx-auto pb-12">
      
      {/* Premium Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-emerald-50 relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-emerald-100/40 to-transparent rounded-full -translate-y-1/3 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-100/30 to-transparent rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-3">
            <Link href="/dashboard" className="p-2 bg-emerald-50 rounded-full text-emerald-600 hover:bg-emerald-100 transition-colors shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
              <Package className="w-3 h-3" /> Pantauan Logistik
            </div>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Pesanan Saya</h1>
          <p className="text-slate-500 mt-2 font-medium">Lacak status pesanan dan riwayat pembelanjaan Anda secara real-time.</p>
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
          <div className="text-center py-20 text-emerald-600 font-bold animate-pulse">Memuat riwayat pesanan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 glass-panel bg-white/50 backdrop-blur-sm rounded-[2rem] border-0 shadow-sm text-slate-500">
            <Package className="w-16 h-16 mx-auto mb-4 opacity-20 text-slate-400" />
            <p className="font-bold text-lg text-slate-700">Belum ada pesanan</p>
            <p className="text-sm">Tidak ada pesanan yang sesuai dengan status ini.</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className={styles.orderCard}>
              <div className={styles.orderCardHeader}>
              {/* Store name + Chat button */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 font-extrabold text-slate-900 text-lg">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Store className="w-4 h-4 text-emerald-600" />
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
                    <span className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm border border-transparent ${
                      badge.colorClass.includes('yellow') ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                      badge.colorClass.includes('blue') ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                      badge.colorClass.includes('green') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                      'bg-gray-50 text-gray-600 border-gray-200'
                    }`}>
                      <Icon className="w-4 h-4" /> {badge.label}
                    </span>
                  )
                })()}
              </div>

              {order.items && order.items.length > 0 && (
                <div className="flex items-start gap-5 mb-5 pb-5 border-b border-gray-50">
                  <div className="w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center shadow-inner relative group-hover:shadow-md transition-all">
                    {order.items[0].product?.image_url ? (
                      <img src={order.items[0].product.image_url} alt={order.items[0].product_name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                    ) : (
                      <span className="text-3xl opacity-50">📦</span>
                    )}
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                    <h3 className="font-extrabold text-slate-900 text-lg truncate mb-1">{order.items[0].product_name}</h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {Number(order.items[0].quantity)} x <span className="font-bold text-slate-700">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(order.items[0].unit_price))}</span>
                    </p>
                    {order.items.length > 1 && (
                      <p className="text-xs text-emerald-600 mt-2 font-bold bg-emerald-50 px-2 py-1 rounded-lg inline-block w-max">
                        + {order.items.length - 1} produk lainnya
                      </p>
                    )}
                  </div>
                </div>
              )}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="flex-1 p-4 bg-amber-50/50 rounded-2xl w-full md:w-auto">
                    <p className="text-xs text-amber-700/70 font-bold uppercase tracking-wider mb-1">Total Belanja</p>
                    <p className="text-2xl font-black text-amber-600">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(order.total_price))}</p>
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

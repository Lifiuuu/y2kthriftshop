'use client'

import { Store, ChevronRight, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useOrderList, TABS } from './useOrderList'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  tabBar: 'bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6',
  tabBarInner: 'flex overflow-x-auto hide-scrollbar',
  tab: (active: boolean) =>
    `whitespace-nowrap px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
      active
        ? 'border-[var(--green-nature)] text-[var(--green-nature)]'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
    }`,
  orderCard: 'bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow',
  orderCardHeader: 'flex items-center justify-between border-b border-gray-100 pb-3 mb-4',
  detailLink: 'flex-1 md:flex-none flex items-center justify-center gap-1 px-4 py-2 bg-[var(--green-mist)] text-[var(--green-nature)] hover:bg-[#d1e6d8] transition-colors rounded-lg font-medium text-sm',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OrderListPage() {
  const { activeTab, setActiveTab, filteredOrders, isLoading, getStatusBadge } = useOrderList()

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pesanan Saya</h1>

      <div className={styles.tabBar}>
        <div className={styles.tabBarInner}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={styles.tab(activeTab === tab)}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">Memuat pesanan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Tidak ada pesanan untuk status ini.</p>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className={styles.orderCard}>
              <div className={styles.orderCardHeader}>
                <div className="flex items-center gap-2 font-semibold text-gray-800">
                  <Store className="w-4 h-4 text-gray-500" />
                  {order.store?.store_name || 'Toko tidak diketahui'}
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
                    <span className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${badge.colorClass}`}>
                      <Icon className="w-3 h-3" /> {badge.label}
                    </span>
                  )
                })()}
              </div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">Total Belanja</p>
                  <p className="text-lg font-bold text-[var(--amber-sun)]">Rp{order.total_price.toLocaleString('id-ID')}</p>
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

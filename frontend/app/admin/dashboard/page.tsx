'use client'

import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2 } from 'lucide-react'
import { useAdminDashboard } from './useAdminDashboard'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  statCard: (color: string) => `stat-card bg-white border-l-4 border-${color}-500`,
  statLabel: 'text-sm font-bold text-gray-500 uppercase',
  statValue: 'text-3xl font-black text-gray-900',
  statSub: 'text-xs text-gray-500 mt-2',
  statusRow: (highlight?: boolean) =>
    `flex items-center justify-between p-3 ${highlight ? 'bg-green-50 rounded-lg text-green-800' : 'bg-gray-50 rounded-lg'}`,
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
  if (!data) return <p className="text-center text-red-500 py-12">Gagal memuat data dashboard.</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-500 mt-1">Ringkasan statistik platform AgriDirect.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className={styles.statCard('blue')}>
          <div className="flex justify-between items-start mb-2">
            <p className={styles.statLabel}>Total Pengguna</p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <h2 className={styles.statValue}>{data.total_customers + data.total_suppliers}</h2>
          <p className={styles.statSub}>{data.total_customers} Konsumen • {data.total_suppliers} Pemasok</p>
        </div>

        <div className={styles.statCard('green')}>
          <div className="flex justify-between items-start mb-2">
            <p className={styles.statLabel}>Toko Terverifikasi</p>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <h2 className={styles.statValue}>{data.verified_suppliers}</h2>
          <p className={styles.statSub}>Dari total {data.total_suppliers} toko</p>
        </div>

        <div className={styles.statCard('amber')}>
          <div className="flex justify-between items-start mb-2">
            <p className={styles.statLabel}>Antrean Verifikasi</p>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <h2 className={styles.statValue}>{data.pending_verification}</h2>
          <p className="text-xs text-amber-600 mt-2">Butuh tindakan admin</p>
        </div>

        <div className={styles.statCard('purple')}>
          <div className="flex justify-between items-start mb-2">
            <p className={styles.statLabel}>Lelang Aktif</p>
            <ListOrdered className="w-5 h-5 text-purple-500" />
          </div>
          <h2 className={styles.statValue}>{data.rfqs_open}</h2>
          <p className={styles.statSub}>{data.rfqs_closed} lelang telah selesai</p>
        </div>
      </div>

      <div className="card p-6 bg-white max-w-2xl">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-blue-500" /> Status Pesanan (Spot Market)
        </h3>
        <div className="space-y-4">
          {[
            { label: 'Menunggu (Pending)', key: 'pending' },
            { label: 'Diproses Pemasok', key: 'processing' },
            { label: 'Dalam Pengiriman', key: 'shipped' },
            { label: 'Selesai (Completed)', key: 'completed', highlight: true },
          ].map(({ label, key, highlight }) => (
            <div key={key} className={styles.statusRow(highlight)}>
              <span className="font-semibold">{label}</span>
              <span className="font-bold text-lg">{data.orders_by_status[key] || 0}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

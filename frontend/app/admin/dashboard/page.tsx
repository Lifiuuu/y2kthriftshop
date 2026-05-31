'use client'

import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2, ArrowRight } from 'lucide-react'
import { useAdminDashboard } from './useAdminDashboard'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  statCard: 'relative bg-white/90 backdrop-blur-xl border border-slate-100 rounded-3xl p-6 overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300',
  statLabel: 'text-xs font-bold text-slate-400 uppercase tracking-widest',
  statValue: 'text-5xl font-black text-slate-800 tracking-tighter mt-4 mb-2',
  statSub: 'text-sm font-medium text-slate-500',
  iconWrap: (glowColor: string, bgColor: string, textColor: string) => 
    `p-3 rounded-2xl transition-all duration-300 group-hover:scale-110 shadow-lg ${bgColor} ${textColor} ${glowColor}`,
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard()

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-[var(--green-nature)]" /></div>
  if (!data) return <p className="text-center text-red-500 py-12 font-medium">Gagal memuat data dashboard.</p>

  const totalOrders = Object.values(data.orders_by_status).reduce((acc, curr) => acc + curr, 0) || 1

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard Admin</h1>
        <p className="text-slate-500 mt-2 text-lg">Pusat kendali dan analitik platform AgriDirect.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className={styles.statCard}>
          <div className="flex justify-between items-start">
            <p className={styles.statLabel}>Total Pengguna</p>
            <div className={styles.iconWrap('shadow-blue-500/20', 'bg-blue-50 group-hover:bg-blue-500', 'text-blue-500 group-hover:text-white')}>
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.total_customers + data.total_suppliers}</h2>
          <div className="flex gap-2">
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{data.total_customers} Pembeli</span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">{data.total_suppliers} Pemasok</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className="flex justify-between items-start">
            <p className={styles.statLabel}>Toko Terverifikasi</p>
            <div className={styles.iconWrap('shadow-emerald-500/20', 'bg-emerald-50 group-hover:bg-emerald-500', 'text-emerald-500 group-hover:text-white')}>
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.verified_suppliers}</h2>
          <p className={styles.statSub}>Toko beroperasi penuh</p>
        </div>

        <div className={styles.statCard}>
          <div className="flex justify-between items-start">
            <p className={styles.statLabel}>Antrean Verifikasi</p>
            <div className={styles.iconWrap('shadow-amber-500/20', 'bg-amber-50 group-hover:bg-amber-500', 'text-amber-500 group-hover:text-white')}>
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.pending_verification}</h2>
          <p className="text-sm font-bold text-amber-600 mt-2 flex items-center gap-1">
            Butuh tindakan admin <ArrowRight className="w-4 h-4" />
          </p>
        </div>

        <div className={styles.statCard}>
          <div className="flex justify-between items-start">
            <p className={styles.statLabel}>Lelang Aktif</p>
            <div className={styles.iconWrap('shadow-purple-500/20', 'bg-purple-50 group-hover:bg-purple-500', 'text-purple-500 group-hover:text-white')}>
              <ListOrdered className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.rfqs_open}</h2>
          <p className={styles.statSub}>{data.rfqs_closed} lelang telah selesai</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-[#0A4D26]/10 text-[#0A4D26] rounded-2xl">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Status Pesanan (Spot Market)</h3>
            <p className="text-sm font-medium text-slate-500">Pemantauan alur distribusi secara langsung</p>
          </div>
        </div>
        
        <div className="space-y-6">
          {[
            { label: 'Menunggu', key: 'pending', color: 'bg-amber-500', bgWrap: 'bg-amber-50' },
            { label: 'Diproses Pemasok', key: 'processing', color: 'bg-blue-500', bgWrap: 'bg-blue-50' },
            { label: 'Dalam Pengiriman', key: 'shipped', color: 'bg-indigo-500', bgWrap: 'bg-indigo-50' },
            { label: 'Selesai', key: 'completed', color: 'bg-emerald-500', bgWrap: 'bg-emerald-50' },
          ].map(({ label, key, color, bgWrap }) => {
            const count = data.orders_by_status[key] || 0
            const percentage = Math.round((count / totalOrders) * 100)
            
            return (
              <div key={key} className="group cursor-pointer">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-slate-700">{label}</span>
                  <span className="text-sm font-black text-slate-900">{count} <span className="text-slate-400 font-medium ml-1">({percentage}%)</span></span>
                </div>
                <div className={`w-full h-3 rounded-full overflow-hidden ${bgWrap}`}>
                  <div 
                    className={`h-full rounded-full ${color} transition-all duration-1000 ease-out group-hover:brightness-110`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

'use client'

import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2, ArrowRight } from 'lucide-react'
import { useAdminDashboard } from './useAdminDashboard'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  statCard: 'relative bg-white border border-[#EAE5D9] rounded-[2rem] p-8 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300',
  statLabel: 'text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]',
  statValue: 'text-5xl font-serif font-bold text-[#1A3626] tracking-tight mt-6 mb-3',
  statSub: 'text-sm font-medium text-[#1A3626]/60',
  iconWrap: (bgColor: string, textColor: string) => 
    `w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-sm border border-[#EAE5D9] ${bgColor} ${textColor}`,
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard()

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>
  if (!data) return <p className="text-center text-red-500 py-12 font-medium">Gagal memuat data dashboard.</p>

  const totalOrders = Object.values(data.orders_by_status).reduce((acc, curr) => acc + curr, 0) || 1

  return (
    <div className="font-sans">
      <div className="mb-12">
        <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Dashboard Admin</h1>
        <p className="text-[#1A3626]/60 text-lg font-medium">Pusat kendali dan analitik ekosistem AgriDirect.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className={styles.statCard}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#F4EFE6] rounded-bl-full -mr-10 -mt-10 opacity-50 pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start relative z-10">
            <p className={styles.statLabel}>Total Pengguna</p>
            <div className={styles.iconWrap('bg-[#FAFAF8]', 'text-amber-600')}>
              <Users className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.total_customers + data.total_suppliers}</h2>
          <div className="flex gap-2 relative z-10">
            <span className="text-[10px] font-bold text-[#1A3626] bg-[#F4EFE6] px-3 py-1.5 rounded-full tracking-widest uppercase shadow-sm border border-[#EAE5D9]">{data.total_customers} Pembeli</span>
            <span className="text-[10px] font-bold text-[#F4EFE6] bg-[#1A3626] px-3 py-1.5 rounded-full tracking-widest uppercase shadow-sm">{data.total_suppliers} Pemasok</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#FAFAF8] rounded-bl-full -mr-10 -mt-10 opacity-50 pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start relative z-10">
            <p className={styles.statLabel}>Toko Terverifikasi</p>
            <div className={styles.iconWrap('bg-[#1A3626]', 'text-[#F4EFE6]')}>
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.verified_suppliers}</h2>
          <p className={styles.statSub}>Toko beroperasi penuh</p>
        </div>

        <div className={styles.statCard}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full -mr-10 -mt-10 pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start relative z-10">
            <p className={styles.statLabel}>Antrean Verifikasi</p>
            <div className={styles.iconWrap('bg-amber-100', 'text-amber-600')}>
              <Clock className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.pending_verification}</h2>
          <p className="text-sm font-bold text-amber-600 mt-2 flex items-center gap-1">
            Butuh tindakan admin <ArrowRight className="w-4 h-4" />
          </p>
        </div>

        <div className={styles.statCard}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#F4EFE6]/50 rounded-bl-full -mr-10 -mt-10 pointer-events-none group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start relative z-10">
            <p className={styles.statLabel}>Lelang Aktif</p>
            <div className={styles.iconWrap('bg-[#FAFAF8]', 'text-[#1A3626]')}>
              <ListOrdered className="w-6 h-6" />
            </div>
          </div>
          <h2 className={styles.statValue}>{data.rfqs_open}</h2>
          <p className={styles.statSub}>{data.rfqs_closed} lelang telah selesai</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] p-10 shadow-sm border border-[#EAE5D9] max-w-4xl">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 bg-[#1A3626] text-[#F4EFE6] rounded-full flex items-center justify-center border border-[#EAE5D9]">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-serif font-bold text-[#1A3626] tracking-tight mb-1">Status Pesanan (Logistik Spot)</h3>
            <p className="text-sm font-medium text-[#1A3626]/60">Pemantauan alur distribusi secara langsung</p>
          </div>
        </div>
        
        <div className="space-y-8">
          {[
            { label: 'Menunggu Pembayaran', key: 'pending', color: 'bg-amber-500', bgWrap: 'bg-[#FAFAF8]' },
            { label: 'Diproses Pemasok', key: 'processing', color: 'bg-orange-500', bgWrap: 'bg-[#FAFAF8]' },
            { label: 'Dalam Pengiriman', key: 'shipped', color: 'bg-emerald-500', bgWrap: 'bg-[#FAFAF8]' },
            { label: 'Selesai Diterima', key: 'completed', color: 'bg-[#1A3626]', bgWrap: 'bg-[#FAFAF8]' },
          ].map(({ label, key, color, bgWrap }) => {
            const count = data.orders_by_status[key] || 0
            const percentage = Math.round((count / totalOrders) * 100)
            
            return (
              <div key={key} className="group cursor-pointer">
                <div className="flex justify-between items-end mb-3">
                  <span className="text-sm font-bold text-[#1A3626]/80">{label}</span>
                  <span className="text-base font-bold text-[#1A3626]">{count} <span className="text-[#1A3626]/40 font-medium ml-1">({percentage}%)</span></span>
                </div>
                <div className={`w-full h-4 rounded-full overflow-hidden border border-[#EAE5D9] ${bgWrap}`}>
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

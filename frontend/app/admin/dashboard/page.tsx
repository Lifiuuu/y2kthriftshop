'use client'

import { useState, useEffect, useCallback } from 'react'
import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2, ArrowRight, MessageSquare, AlertTriangle, CheckSquare2 } from 'lucide-react'
import { useAdminDashboard } from './useAdminDashboard'
import { api, Refund } from '@/lib/api'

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

<<<<<<< HEAD
  // Disputes state
  const [disputes, setDisputes] = useState<Refund[]>([])
  const [isDisputesLoading, setIsDisputesLoading] = useState(true)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMsg({ type, text })
    setTimeout(() => setToastMsg(null), 4000)
  }

  const fetchDisputes = useCallback(async () => {
    setIsDisputesLoading(true)
    try {
      const res = await api.disputes.list()
      setDisputes(res.data || [])
    } catch { /* silently fail */ }
    finally { setIsDisputesLoading(false) }
  }, [])

  useEffect(() => { fetchDisputes() }, [fetchDisputes])

  const handleApproveRefund = async (orderId: string) => {
    if (!confirm('Setujui refund ini? Dana akan dicairkan ke Customer dan Supplier akan dikenakan denda Rp5.000.')) return
    setApprovingId(orderId)
    try {
      await api.disputes.approve(orderId)
      showToast('success', 'Refund berhasil disetujui dan dana sedang diproses.')
      setDisputes(prev => prev.filter(d => d.order_id !== orderId))
    } catch (err: any) {
      showToast('error', err.message || 'Gagal menyetujui refund.')
    } finally {
      setApprovingId(null)
    }
  }

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-[var(--green-nature)]" /></div>
=======
  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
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

<<<<<<< HEAD
      {/* Order Status Card */}
      <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-[#0A4D26]/10 text-[#0A4D26] rounded-2xl">
=======
      <div className="bg-white rounded-[2rem] p-10 shadow-sm border border-[#EAE5D9] max-w-4xl">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 bg-[#1A3626] text-[#F4EFE6] rounded-full flex items-center justify-center border border-[#EAE5D9]">
>>>>>>> de06326254f3d5da67295d3f865c4cb4c73e0011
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

      {/* Dispute Management Table */}
      <div className="bg-white rounded-3xl p-8 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-slate-100 mt-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Penyelesaian Sengketa</h3>
              <p className="text-sm text-slate-500">Komplain customer yang menunggu persetujuan refund</p>
            </div>
          </div>
          {disputes.length > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{disputes.length}</span>
          )}
        </div>

        {isDisputesLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-300" /></div>
        ) : disputes.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
              <CheckSquare2 className="w-8 h-8 text-emerald-400" />
            </div>
            <p className="text-slate-500 font-medium">Tidak ada sengketa aktif saat ini</p>
            <p className="text-sm text-slate-400 mt-1">Semua komplain sudah ditangani ✓</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">ID Pesanan</th>
                  <th className="text-left p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Customer</th>
                  <th className="text-left p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Alasan</th>
                  <th className="text-left p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Rekening Tujuan</th>
                  <th className="text-right p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Jumlah Refund</th>
                  <th className="text-center p-4 text-xs font-bold text-slate-500 uppercase tracking-wide">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {disputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">
                        #{dispute.order_id?.slice(0, 8)}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700">{(dispute.order as any)?.customer?.full_name || '-'}</td>
                    <td className="p-4 text-slate-600 max-w-[200px]">
                      <p className="truncate">{dispute.reason}</p>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-slate-800">{dispute.bank_code}</span>
                      <span className="text-slate-400 ml-1">{dispute.account_number}</span>
                    </td>
                    <td className="p-4 text-right font-bold text-slate-900">
                      Rp {new Intl.NumberFormat('id-ID').format(dispute.amount)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleApproveRefund(dispute.order_id)}
                        disabled={approvingId === dispute.order_id}
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                      >
                        {approvingId === dispute.order_id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" />
                        )}
                        Setujui Refund
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Toast notification */}
      {toastMsg && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl font-bold text-sm flex items-center gap-2 transition-all ${
          toastMsg.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toastMsg.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          {toastMsg.text}
        </div>
      )}
    </div>
  )
}

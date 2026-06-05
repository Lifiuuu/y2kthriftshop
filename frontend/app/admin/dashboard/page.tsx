'use client'

import { useState, useEffect, useCallback } from 'react'
import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2, ArrowRight, MessageSquare, AlertTriangle, CheckSquare2 } from 'lucide-react'
import { useAdminDashboard } from './useAdminDashboard'
import { api, Refund } from '@/lib/api'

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
    if (!confirm('Setujui refund ini? Dana akan dicairkan ke Customer dan Supplier akan dikenakan denda Rp15.000.')) return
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

      {/* Order Status Card */}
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

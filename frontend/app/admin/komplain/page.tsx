'use client'

import { useState } from 'react'
import { useDisputes } from './useDisputes'
import { Loader2, AlertCircle, FileText, CheckCircle, XCircle, Search, Store as StoreIcon, User, PackageX } from 'lucide-react'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { Refund } from '@/lib/api'

export default function AdminKomplainPage() {
  const { disputes, loading, error, resolveDispute } = useDisputes()
  const [selectedDispute, setSelectedDispute] = useState<Refund | null>(null)
  
  const [resolveAction, setResolveAction] = useState<'approve' | 'reject' | null>(null)
  const [reasonText, setReasonText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleResolve = async () => {
    if (!selectedDispute || !resolveAction) return
    if (resolveAction === 'reject' && !reasonText.trim()) {
      alert('Alasan penolakan wajib diisi.')
      return
    }

    try {
      setIsSubmitting(true)
      await resolveDispute(selectedDispute.id, resolveAction, reasonText)
      setSelectedDispute(null)
      setResolveAction(null)
      setReasonText('')
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading && disputes.length === 0) {
    return <div className="flex justify-center items-center py-20"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
  }

  return (
    <div className="font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Pusat Resolusi Komplain</h1>
        <p className="text-[#1A3626]/60 mt-2">Tinjau dan putuskan sengketa pesanan antara pelanggan dan produsen.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <p className="font-medium text-sm">{error}</p>
        </div>
      )}

      {/* ── Table List ────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#EAE5D9] rounded-2xl shadow-sm overflow-hidden">
        {disputes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-[#FAFAF8] rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-[#1A3626]">Tidak Ada Komplain Aktif</h3>
            <p className="text-[#1A3626]/60 mt-2 text-sm">Saat ini tidak ada laporan pesanan bermasalah yang menunggu keputusan Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                  <th className="px-6 py-4 text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider">ID Pesanan & Tanggal</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider">Pelapor (Pembeli)</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider">Tergugat (Produsen)</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider">Nilai Sengketa</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5D9]">
                {disputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-[#FAFAF8] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm font-bold text-[#1A3626]">
                        #{dispute.order_id.slice(0, 8).toUpperCase()}
                      </div>
                      <div className="text-xs text-[#1A3626]/60 mt-1">
                        {dispute.created_at ? format(new Date(dispute.created_at), 'dd MMM yyyy HH:mm', { locale: idLocale }) : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-[#1A3626]/40" />
                        <span className="text-sm font-bold text-[#1A3626]">{dispute.order?.customer?.full_name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StoreIcon className="w-4 h-4 text-amber-600/60" />
                        <span className="text-sm font-medium text-[#1A3626]">{dispute.order?.store?.store_name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-red-600">
                        Rp {new Intl.NumberFormat('id-ID').format(dispute.amount)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedDispute(dispute)}
                        className="px-4 py-2 bg-[#1A3626] text-[#F4EFE6] text-xs font-bold rounded-lg hover:bg-amber-600 transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Detail Modal ────────────────────────────────────────────────────── */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="px-8 py-6 border-b border-[#EAE5D9] flex items-center justify-between bg-[#FAFAF8]">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#1A3626] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-600" />
                  Review Komplain #{selectedDispute.order_id.slice(0, 8).toUpperCase()}
                </h3>
                <p className="text-sm text-[#1A3626]/60 mt-1">Dibuat: {selectedDispute.created_at ? format(new Date(selectedDispute.created_at), 'dd MMM yyyy', { locale: idLocale }) : '-'}</p>
              </div>
              <button 
                onClick={() => setSelectedDispute(null)}
                className="p-2 text-[#1A3626]/40 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider mb-2">Alasan Komplain</h4>
                    <p className="text-sm text-[#1A3626] bg-red-50 p-4 rounded-xl border border-red-100 leading-relaxed font-medium">
                      {selectedDispute.reason}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider mb-2">Rekening Pengembalian Dana (Pelanggan)</h4>
                    <div className="bg-[#FAFAF8] p-4 rounded-xl border border-[#EAE5D9] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-[#1A3626]/60">Bank</span>
                        <span className="text-sm font-bold text-[#1A3626] uppercase">{selectedDispute.bank_code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-[#1A3626]/60">No. Rekening</span>
                        <span className="text-sm font-mono font-bold text-[#1A3626]">{selectedDispute.account_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-[#1A3626]/60">A.N</span>
                        <span className="text-sm font-bold text-[#1A3626]">{selectedDispute.account_name || '-'}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#EAE5D9] mt-2">
                        <span className="text-xs text-[#1A3626]/60">Total Refund</span>
                        <span className="text-sm font-bold text-red-600">Rp {new Intl.NumberFormat('id-ID').format(selectedDispute.amount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1A3626]/50 uppercase tracking-wider mb-2">Bukti Foto</h4>
                  <div className="w-full aspect-square bg-[#FAFAF8] rounded-2xl border border-[#EAE5D9] overflow-hidden flex items-center justify-center">
                    {selectedDispute.evidence_url ? (
                      <img src={selectedDispute.evidence_url} alt="Bukti" className="w-full h-full object-contain" />
                    ) : (
                      <div className="text-center">
                        <PackageX className="w-8 h-8 text-[#1A3626]/20 mx-auto mb-2" />
                        <span className="text-sm font-medium text-[#1A3626]/40">Tidak ada foto bukti</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-[#EAE5D9]">
                <h4 className="text-sm font-bold text-[#1A3626] mb-4">Keputusan Admin</h4>
                
                {resolveAction ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-sm font-medium text-[#1A3626]">
                      Anda memilih untuk <strong className={resolveAction === 'approve' ? 'text-emerald-600' : 'text-red-600'}>
                        {resolveAction === 'approve' ? 'MENYETUJUI' : 'MENOLAK'}
                      </strong> komplain ini.
                    </p>
                    {resolveAction === 'reject' && (
                      <textarea
                        className="w-full min-h-[100px] p-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl text-sm focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none"
                        placeholder="Masukkan alasan penolakan untuk pembeli..."
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                      />
                    )}
                    {resolveAction === 'approve' && (
                      <textarea
                        className="w-full min-h-[100px] p-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl text-sm focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none"
                        placeholder="Opsional: Catatan untuk produsen mengenai penalti ini..."
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                      />
                    )}
                    <div className="flex gap-3">
                      <button 
                        onClick={handleResolve}
                        disabled={isSubmitting}
                        className="flex-1 py-3 bg-[#1A3626] text-[#F4EFE6] rounded-xl font-bold hover:bg-amber-600 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                      >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Konfirmasi Eksekusi'}
                      </button>
                      <button 
                        onClick={() => { setResolveAction(null); setReasonText(''); }}
                        disabled={isSubmitting}
                        className="px-6 py-3 bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] rounded-xl font-bold hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setResolveAction('approve')}
                      className="flex-1 p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl font-bold flex flex-col items-center justify-center gap-2 hover:bg-emerald-600 hover:text-white transition-all group"
                    >
                      <CheckCircle className="w-6 h-6" />
                      Setujui (Refund ke Pembeli)
                    </button>
                    <button 
                      onClick={() => setResolveAction('reject')}
                      className="flex-1 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl font-bold flex flex-col items-center justify-center gap-2 hover:bg-red-600 hover:text-white transition-all group"
                    >
                      <XCircle className="w-6 h-6" />
                      Tolak (Lanjutkan ke Produsen)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

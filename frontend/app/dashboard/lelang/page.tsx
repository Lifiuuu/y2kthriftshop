'use client'

import { Loader2, Plus, Clock, FileText, Navigation, Upload, CheckCircle, Copy, Cloud, AlertCircle, ScanLine, Box } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { useConsumerLelang } from './useConsumerLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  requestCard: 'bg-white p-6 border border-[#EAE5D9] shadow-sm rounded-3xl mb-6 hover:shadow-xl transition-all',
  requestMeta: 'grid grid-cols-2 md:grid-cols-4 gap-6 py-5 border-y border-[#EAE5D9] mb-6 bg-[#FAFAF8] rounded-2xl px-6 mt-4',
  evalTable: 'w-full text-left border-collapse',
  evalThead: 'bg-[#1A3626] text-[#F4EFE6] text-xs uppercase tracking-widest border-y border-[#2A4A38] font-bold',
  evalRow: 'border-b border-[#EAE5D9] hover:bg-[#FAFAF8] transition-colors',
  modalBox: 'modal max-h-[90vh] overflow-y-auto max-w-5xl w-full bg-white border border-[#EAE5D9] !p-8 !rounded-[2rem] shadow-2xl',
  dpModalBox: 'max-h-[90vh] overflow-y-auto max-w-lg w-full bg-white border border-[#EAE5D9] p-8 rounded-[2rem] shadow-2xl',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Scanner Component ─────────────────────────────────────────────────────────
function BASTScanner({ expectedBidId, onSuccess, onClose }: { expectedBidId: string, onSuccess: (text: string, bidId: string) => void, onClose: () => void }) {
  const isScanningRef = useRef(true);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('reader', {
      qrbox: { width: 250, height: 100 },
      fps: 5,
    }, false)

    scanner.render((decodedText) => {
      if (isScanningRef.current) {
        isScanningRef.current = false;
        // Do not clear scanner here, let the component unmount handle it.
        onSuccess(decodedText, expectedBidId)
      }
    }, (err) => {
      // ignore
    })

    return () => {
      try {
        scanner.clear().catch(e => console.warn("Failed to clear scanner async", e))
      } catch (err) {
        console.warn("Failed to clear scanner sync", err)
      }
    }
  }, [expectedBidId, onSuccess])

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="max-w-md w-full bg-white rounded-[2rem] overflow-hidden shadow-2xl relative border border-[#EAE5D9]">
        <div className="p-6 text-center border-b border-[#EAE5D9]">
          <h2 className="text-xl font-serif font-bold text-[#1A3626]">Scan BAST</h2>
          <p className="text-sm text-[#1A3626]/60 mt-1">Arahkan kamera ke kode Barcode/QR kurir</p>
        </div>
        <div id="reader" className="w-full"></div>
        <div className="p-6">
          <button onClick={onClose} className="w-full py-4 bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] rounded-full font-bold">Batalkan</button>
        </div>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerBiddingPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const {
    requests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval,
    // DP payment
    dpBid, setDpBid,
    dpFile, setDpFile,
    isDpUploading, dpError, setDpError,
    openDpModal, submitDp,
    showScannerForBidId, setShowScannerForBidId,
    handleScanSuccess,
    pelunasanBid, setPelunasanBid,
    pelunasanFile, setPelunasanFile,
    isPelunasanUploading,
    pelunasanError, setPelunasanError,
    openPelunasanModal,
    submitPelunasan,
  } = useConsumerLelang()

  const handleCopy = (text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!isDpUploading && dpBid?.accountNumber) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (isDpUploading || !dpBid?.accountNumber) return

    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setDpFile(file)
      setDpError(null)
    }
  }

  return (
    <div className="font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-amber-600/30 rounded-full translate-y-1/2 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 text-[#F4EFE6]">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard" className="p-2 bg-[#F4EFE6]/10 rounded-full text-[#F4EFE6] hover:bg-[#F4EFE6]/20 transition-colors shrink-0 backdrop-blur-sm border border-[#F4EFE6]/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-amber-500/30 backdrop-blur-md">
              <Navigation className="w-3.5 h-3.5" /> Pemasok Jarak Jauh
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-3">Kelola Lelang</h1>
          <p className="text-[#F4EFE6]/70 font-medium max-w-md">Buat lelang baru atau bandingkan tawaran harga terbaik dari berbagai produsen.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="bg-[#F4EFE6] text-[#1A3626] rounded-full shadow-lg hover:-translate-y-1 hover:shadow-xl hover:bg-amber-600 hover:text-[#F4EFE6] transition-all font-bold px-8 py-4 text-sm tracking-wide relative z-10 flex items-center gap-2 border border-[#EAE5D9]">
          <Plus className="w-5 h-5" /> Buat Lelang Baru
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
      ) : requests.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-[2rem] p-12 text-center flex flex-col items-center justify-center min-h-[40vh] shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <FileText className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Belum ada lelang aktif</h3>
          <p className="mt-3 mb-8 max-w-md mx-auto text-[#1A3626]/60 text-sm leading-relaxed">Anda belum pernah membuat permintaan lelang komoditas. Gunakan fitur ini untuk pengadaan dalam skala besar.</p>
          <Link href="/dashboard/lelang/buat" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md">Mulai Buat Lelang</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map(req => {
            const acceptedBid = req.bids?.find(bid => bid.status === 'accepted' || ['menunggu_verifikasi_dp', 'dp_dibayar'].includes(bid.payment_status || ''));
            return (
              <div key={req.id} className={styles.requestCard}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                  <div>
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase mb-3 ${acceptedBid ? 'bg-gray-100 text-gray-600 border border-gray-300' : req.status === 'open' ? 'bg-[#1A3626]/10 text-[#1A3626] border border-[#1A3626]/20' : 'bg-[#FAFAF8] text-[#1A3626]/50 border border-[#EAE5D9]'}`}>
                      {acceptedBid ? 'Lelang Ditutup' : req.status === 'open' ? 'Lelang Terbuka' : 'Ditutup'}
                    </span>
                    <h3 className="font-serif font-bold text-2xl text-[#1A3626]">{req.item_name}</h3>
                  </div>
                  <div className="text-left md:text-right bg-[#F4EFE6] px-6 py-4 rounded-2xl border border-[#EAE5D9] shadow-sm">
                    <div className="text-[10px] text-[#1A3626]/50 font-bold uppercase tracking-widest mb-1">Batas Anggaran</div>
                    <div className="text-amber-600 font-serif font-bold text-3xl leading-none mb-1">{formatRupiah(req.budget_limit)}</div>
                    <div className="text-xs text-[#1A3626]/40 font-medium">per satuan / unit</div>
                  </div>
                </div>
                <div className={styles.requestMeta}>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Volume</p><p className="font-serif font-bold text-lg text-[#1A3626]">{req.volume} unit</p></div>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Komoditas</p><p className="font-serif font-bold text-lg text-[#1A3626] capitalize">{req.category}</p></div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Batas Akhir</p>
                    <p className="font-serif font-bold text-lg text-[#1A3626] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" /> {new Date(req.deadline).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Penawaran Masuk</p>
                    <p className="font-serif font-bold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg inline-block text-lg">{req.bids_count} produsen</p>
                  </div>
                </div>
                <div className="flex justify-end mt-2">
                  {acceptedBid ? (
                    <div className="flex flex-col items-end gap-2">
                      {acceptedBid.store && <p className="text-sm font-bold text-[#1A3626] mb-1">Pemenang: <span className="text-amber-600">{acceptedBid.store.store_name}</span></p>}
                      {acceptedBid.payment_status === 'menunggu_verifikasi_dp' && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-xs font-bold uppercase tracking-wider">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-yellow-600" /> ⏳ Menunggu Supplier Verifikasi DP
                        </span>
                      )}
                      {acceptedBid.payment_status === 'dp_dibayar' && !acceptedBid.is_delivered && (
                        <div className="flex gap-2">
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold uppercase tracking-wider">
                            Pesanan Diproses
                          </span>
                          <button onClick={() => setShowScannerForBidId(acceptedBid.id)} className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1A3626] hover:bg-amber-600 text-white rounded-full text-xs font-bold shadow transition-all active:scale-95">
                            <ScanLine className="w-4 h-4" /> Scan Penerimaan Barang
                          </button>
                        </div>
                      )}
                      {acceptedBid.payment_status === 'dp_dibayar' && acceptedBid.is_delivered && (
                        <div className="flex gap-2">
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-100 text-green-800 border border-green-300 rounded-full text-xs font-bold uppercase tracking-wider">
                            <CheckCircle className="w-3.5 h-3.5 text-green-700" /> Barang Diterima
                          </span>
                          <button onClick={() => openPelunasanModal(acceptedBid)} className="inline-flex items-center gap-1.5 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-bold shadow transition-all active:scale-95">
                            <Box className="w-4 h-4" /> Bayar Pelunasan 50%
                          </button>
                        </div>
                      )}
                      {acceptedBid.payment_status === 'menunggu_verifikasi_pelunasan' && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-bold uppercase tracking-wider">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" /> ⏳ Menunggu Verifikasi Pelunasan
                        </span>
                      )}
                      {acceptedBid.payment_status === 'menunggu_dp' && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-bold uppercase tracking-wider">
                          <Clock className="w-3.5 h-3.5 text-blue-600" /> Segera Lakukan Pembayaran DP
                        </span>
                      )}
                    </div>
                  ) : (
                    <button onClick={() => openEval(req.id)} disabled={req.bids_count === 0} className="bg-[#1A3626] text-[#F4EFE6] rounded-full shadow-md hover:-translate-y-0.5 hover:bg-amber-600 transition-all font-bold px-8 py-3.5 text-sm tracking-wide disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none">
                      {req.status === 'open' ? 'Bandingkan Penawaran' : 'Lihat Hasil Evaluasi'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Bid Evaluation Modal ────────────────────────────────────────────── */}
      {evalRequestId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={styles.modalBox}>
            <div className="flex justify-between items-center mb-8 border-b border-[#EAE5D9] pb-6">
              <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Bandingkan Penawaran</h2>
              <button onClick={() => setEvalRequestId(null)} className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/50 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {isEvalLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
            ) : evalBids.length === 0 ? (
              <div className="text-center py-12">
                <p className="font-serif text-lg text-[#1A3626]">Belum ada penawaran untuk lelang ini.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#EAE5D9]">
                <table className={styles.evalTable}>
                  <thead>
                    <tr className={styles.evalThead}>
                      <th className="py-4 px-5 font-bold">Produsen</th>
                      <th className="py-4 px-5 font-bold">Jarak Logistik</th>
                      <th className="py-4 px-5 font-bold">Harga / Unit</th>
                      <th className="py-4 px-5 font-bold">Estimasi Total</th>
                      <th className="py-4 px-5 font-bold">Catatan Tambahan</th>
                      <th className="py-4 px-5 font-bold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evalBids.map(bid => (
                      <tr key={bid.id} className={styles.evalRow}>
                        <td className="py-5 px-5 font-serif font-bold text-[#1A3626] text-lg">{bid.store_name}</td>
                        <td className="py-5 px-5"><span className="bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] font-bold text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-amber-500" /> {bid.distance_km ? Number(bid.distance_km).toFixed(1) : '?'} km</span></td>
                        <td className="py-5 px-5 font-serif font-bold text-[#1A3626] text-lg">{formatRupiah(bid.bid_price)}</td>
                        <td className="py-5 px-5 font-serif font-bold text-amber-600 text-xl">{formatRupiah(bid.total_cost)}</td>
                        <td className="py-5 px-5 text-sm font-medium text-[#1A3626]/60 max-w-[200px] truncate" title={bid.notes}>{bid.notes || '-'}</td>
                        <td className="py-5 px-5 text-right">
                          {bid.payment_status === 'menunggu_verifikasi_dp' ? (
                            <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-bold uppercase tracking-wider">
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" /> Menunggu Verifikasi DP
                            </span>
                          ) : bid.payment_status === 'dp_dibayar' ? (
                            <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold uppercase tracking-wider">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> DP Dikonfirmasi
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                setEvalRequestId(null)
                                openDpModal(bid)
                              }}
                              disabled={isAccepting === bid.id}
                              className="bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 shadow-md hover:-translate-y-0.5 transition-all font-bold text-sm tracking-wide rounded-full px-6 py-3 disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
                            >
                              {isAccepting === bid.id ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Terima Tawaran'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Modal Pembayaran DP ─────────────────────────────────────────────── */}
      {dpBid && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={styles.dpModalBox}>
            {/* Header */}
            <div className="flex justify-between items-start mb-6 pb-5 border-b border-[#EAE5D9]">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Pembayaran DP 50%</h2>
                <p className="text-sm text-[#1A3626]/60 mt-1 font-medium">Konfirmasi komitmen Anda kepada supplier</p>
              </div>
              <button
                onClick={() => setDpBid(null)}
                disabled={isDpUploading}
                className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/40 transition-colors disabled:opacity-30"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Ringkasan Order */}
            <div className="bg-[#FAFAF8] rounded-2xl p-5 border border-[#EAE5D9] mb-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#1A3626]/60 font-medium">Supplier</span>
                <span className="font-bold text-[#1A3626]">{dpBid.storeName}</span>
              </div>
              <div className="flex justify-between items-center border-t border-[#EAE5D9] pt-3">
                <span className="text-sm text-[#1A3626]/60 font-medium">Total Harga</span>
                <span className="font-serif font-bold text-[#1A3626] text-lg">{formatRupiah(dpBid.totalCost)}</span>
              </div>
              <div className="flex justify-between items-center bg-amber-50 -mx-5 px-5 py-3 rounded-xl border-t border-amber-100">
                <span className="text-sm font-bold text-amber-700">Tagihan DP (50%)</span>
                <span className="font-serif font-bold text-amber-600 text-xl">{formatRupiah(dpBid.totalCost * 0.5)}</span>
              </div>
            </div>

            {/* Info Rekening */}
            {!dpBid.accountNumber ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-5 flex flex-col items-center text-center">
                <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
                <span className="text-sm font-bold text-red-700">Supplier belum mengatur rekening bank</span>
                <p className="text-xs text-red-600/70 mt-1 max-w-[280px]">Anda tidak dapat mengirim bukti transfer DP karena supplier belum melengkapi data rekening bank.</p>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-600 rounded-xl p-5 mb-5 shadow-sm">
                <p className="text-xs font-bold text-green-800 uppercase tracking-widest mb-3">Transfer DP ke Rekening Berikut</p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-800/70 font-medium">Bank</span>
                    <span className="font-bold text-green-900 uppercase">{(dpBid.bankName || '').toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-800/70 font-medium">No. Rekening</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-green-900 text-lg tracking-wider font-mono">{dpBid.accountNumber}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(dpBid.accountNumber || '')}
                        className="px-2.5 py-1 rounded-lg bg-green-100 hover:bg-green-200 text-green-800 transition-all flex items-center gap-1 text-xs font-bold shadow-sm active:scale-95"
                        title="Salin No. Rekening"
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-800/70 font-medium">Atas Nama</span>
                    <span className="font-bold text-gray-700 text-sm">{dpBid.accountOwner}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-green-200 pt-3">
                    <span className="text-sm font-bold text-green-800">Jumlah Transfer</span>
                    <span className="font-serif font-black text-orange-600 text-2xl tracking-tight">{formatRupiah(dpBid.totalCost * 0.5)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Upload Bukti Transfer */}
            <div className="mb-5">
              <label className="block text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest mb-3">
                Upload Bukti Transfer
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => {
                  if (!isDpUploading && dpBid.accountNumber) {
                    fileInputRef.current?.click()
                  }
                }}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${!dpBid.accountNumber
                    ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed pointer-events-none'
                    : dpFile
                      ? 'border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 cursor-pointer'
                      : isDragging
                        ? 'border-green-600 bg-green-50/50 cursor-pointer'
                        : 'border-[#EAE5D9] bg-[#FAFAF8] hover:border-green-600 hover:bg-green-50/10 cursor-pointer'
                  } ${isDpUploading ? 'cursor-not-allowed opacity-60' : ''}`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isDpUploading || !dpBid.accountNumber}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null
                    setDpFile(file)
                    if (file) setDpError(null)
                  }}
                />
                {dpFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative w-24 h-24 border border-emerald-200 rounded-lg overflow-hidden bg-white shadow-sm flex items-center justify-center">
                      <img
                        src={URL.createObjectURL(dpFile)}
                        alt="Preview Bukti Transfer"
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-emerald-800 text-sm truncate max-w-[250px]">{dpFile.name}</p>
                      <p className="text-xs text-emerald-600">{(dpFile.size / 1024).toFixed(0)} KB — Klik untuk mengganti</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-2">
                    <Cloud className={`w-10 h-10 ${isDragging ? 'text-green-600' : 'text-[#1A3626]/30'} transition-colors`} />
                    <div>
                      <p className="font-bold text-[#1A3626]/70 text-sm">
                        Seret & taruh file di sini atau <span className="text-green-700 hover:text-green-800 underline">pilih file</span>
                      </p>
                      <p className="text-xs text-[#1A3626]/40 mt-1">Mendukung gambar JPG, PNG, WEBP — Maks 10MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Error */}
            {dpError && (
              <p className="text-red-500 text-sm font-medium mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                ⚠️ {dpError}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setDpBid(null)}
                disabled={isDpUploading}
                className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={submitDp}
                disabled={isDpUploading || !dpFile || !dpBid.accountNumber}
                className="flex-1 py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
              >
                {isDpUploading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Mengirim...</>
                ) : (
                  'Konfirmasi Pembayaran DP'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── BAST Scanner ───────────────────────────────────────────────────── */}
      {showScannerForBidId && (
        <BASTScanner
          expectedBidId={showScannerForBidId}
          onSuccess={handleScanSuccess}
          onClose={() => setShowScannerForBidId(null)}
        />
      )}

      {/* ── Modal Pelunasan 50% ───────────────────────────────────────────── */}
      {pelunasanBid && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={styles.dpModalBox}>
            <div className="flex justify-between items-start mb-6 pb-5 border-b border-[#EAE5D9]">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Pelunasan 50%</h2>
                <p className="text-sm text-[#1A3626]/60 mt-1 font-medium">{pelunasanBid.storeName}</p>
              </div>
              <button onClick={() => setPelunasanBid(null)} className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/40 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="bg-[#FAFAF8] rounded-2xl p-4 border border-[#EAE5D9] mb-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#1A3626]/60">Total Pesanan</span>
                <span className="font-bold text-[#1A3626]">{formatRupiah(pelunasanBid.totalCost)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#1A3626]/60">DP Dibayar</span>
                <span className="font-bold text-green-700">- {formatRupiah(pelunasanBid.totalCost * 0.5)}</span>
              </div>
              <div className="flex justify-between items-center border-t border-green-200 pt-3">
                <span className="text-sm font-bold text-green-800">Sisa Pelunasan</span>
                <span className="font-serif font-black text-orange-600 text-2xl tracking-tight">{formatRupiah(pelunasanBid.totalCost * 0.5)}</span>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest mb-3">Upload Bukti Transfer Pelunasan</label>
              <div
                onClick={() => { if (!isPelunasanUploading) fileInputRef.current?.click() }}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${pelunasanFile ? 'border-emerald-500 bg-emerald-50/50 cursor-pointer' : 'border-[#EAE5D9] bg-[#FAFAF8] cursor-pointer hover:border-green-600'} ${isPelunasanUploading ? 'cursor-not-allowed opacity-60' : ''}`}
              >
                <input
                  ref={fileInputRef} type="file" accept="image/*" className="hidden" disabled={isPelunasanUploading}
                  onChange={(e) => { const file = e.target.files?.[0] ?? null; setPelunasanFile(file); if (file) setPelunasanError(null) }}
                />
                {pelunasanFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <p className="font-bold text-emerald-800 text-sm">{pelunasanFile.name}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-2">
                    <Cloud className="w-10 h-10 text-[#1A3626]/30" />
                    <p className="font-bold text-[#1A3626]/70 text-sm">Klik untuk upload bukti pelunasan</p>
                  </div>
                )}
              </div>
            </div>

            {pelunasanError && <p className="text-red-500 text-sm font-medium mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3">⚠️ {pelunasanError}</p>}

            <div className="flex gap-3">
              <button onClick={() => setPelunasanBid(null)} disabled={isPelunasanUploading} className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold">Batal</button>
              <button onClick={() => submitPelunasan(1)} disabled={isPelunasanUploading || !pelunasanFile} className="flex-1 py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md disabled:opacity-50">
                {isPelunasanUploading ? 'Mengirim...' : 'Konfirmasi Pelunasan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

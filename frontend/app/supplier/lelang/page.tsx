'use client'

import { Loader2, Handshake, ArrowLeft, ShieldCheck, Clock, CheckCircle2, Eye, QrCode } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import { useSupplierLelang } from './useSupplierLelang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  rfqCard: 'bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm flex flex-col relative overflow-hidden group hover:shadow-xl hover:border-amber-200 transition-all duration-300',
  rfqNotes: 'bg-[#FAFAF8] p-4 rounded-xl border border-[#EAE5D9] text-sm text-[#1A3626]/70 font-medium italic mt-4 mb-6',
  modalBox: 'modal max-w-md w-full bg-white rounded-[2rem] border border-[#EAE5D9] p-8 shadow-2xl',
  bidErrorBox: 'input-error bg-red-50 p-4 rounded-xl text-red-600 font-bold text-sm shadow-sm',
  modalFooter: 'flex gap-3 pt-6 border-t border-[#EAE5D9] mt-8',
}

// ── Badge Status DP ───────────────────────────────────────────────────────────

function DpStatusBadge({ status }: { status: string }) {
  if (status === 'menunggu_dp') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
        <Clock className="w-3 h-3" /> Menunggu Customer Transfer DP
      </span>
    )
  }
  if (status === 'menunggu_verifikasi_dp') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
        <ShieldCheck className="w-3 h-3" /> Verifikasi Bukti DP
      </span>
    )
  }
  if (status === 'dp_dibayar') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
        <CheckCircle2 className="w-3 h-3" /> DP Dikonfirmasi
      </span>
    )
  }
  return null
}

// ── Barcode Component ────────────────────────────────────────────────────────
function BASTBarcode({ value }: { value: string }) {
  const barcodeRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (barcodeRef.current && value) {
      JsBarcode(barcodeRef.current, value, {
        format: 'CODE128',
        width: 2,
        height: 100,
        displayValue: true,
        background: '#ffffff',
        lineColor: '#1A3626',
        margin: 10
      })
    }
  }, [value])

  return <svg ref={barcodeRef} className="max-w-full"></svg>
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SupplierBiddingBoard() {
  const {
    board, store, isLoading,
    activeRfq, setActiveRfq,
    bidPrice, setBidPrice,
    bidNotes, setBidNotes,
    isSubmitting, bidError,
    openBidModal, submitBid,
    // DP verification
    myBids,
    dpVerifyBid, setDpVerifyBid,
    isDpConfirming,
    confirmDp,
    submittedRequestIds,
    showBarcodeBidId, setShowBarcodeBidId,
  } = useSupplierLelang()

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>

  if (!store || !store.verified) {
    return (
      <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6 border border-amber-100">
          <Handshake className="w-8 h-8 text-amber-600" />
        </div>
        <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Bursa Lelang Terkunci</h3>
        <p className="mt-3 text-[#1A3626]/60 font-medium text-sm max-w-md leading-relaxed">Verifikasi profil usaha Anda diperlukan untuk mengakses permintaan pengadaan komoditas dari mitra bisnis.</p>
      </div>
    )
  }

  return (
    <div className="font-sans space-y-10">
      <div className="flex items-center gap-4">
        <Link href="/supplier/dashboard" className="p-3 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Bursa Lelang Komoditas</h1>
          <p className="text-[#1A3626]/60 mt-1 font-medium text-sm">Ajukan penawaran terbaik untuk memenangkan kontrak pengadaan hasil bumi.</p>
        </div>
      </div>

      {/* ── Section: Tawaran Diterima & Status DP ──────────────────────────── */}
      {myBids.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-5">
            <ShieldCheck className="w-5 h-5 text-[#1A3626]" />
            <h2 className="text-xl font-serif font-bold text-[#1A3626]">Tawaran Diterima & Status DP</h2>
          </div>
          <div className="space-y-4">
            {myBids.map(bid => (
              <div key={bid.id} className="bg-white rounded-2xl border border-[#EAE5D9] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-all">
                <div className="space-y-2 flex-1">
                  <p className="font-serif font-bold text-xl text-[#1A3626]">{bid.item_name}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <DpStatusBadge status={bid.payment_status} />
                    {bid.dp_amount && (
                      <span className="text-xs text-[#1A3626]/50 font-medium">
                        DP: {formatRupiah(Number(bid.dp_amount))}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#1A3626]/50 font-medium">
                    Harga penawaran: <span className="font-bold text-[#1A3626]">{formatRupiah(Number(bid.bid_price))} / unit</span> (Total: {formatRupiah(Number(bid.bid_price) * (bid.volume || 1))})
                  </p>
                </div>

                {bid.payment_status === 'menunggu_verifikasi_dp' ? (
                  <button
                    onClick={() => setDpVerifyBid(bid)}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-full shadow-md transition-all active:scale-95 shrink-0"
                  >
                    <Eye className="w-4 h-4" /> Cek Bukti Pembayaran
                  </button>
                ) : bid.payment_status === 'dp_dibayar' ? (
                  <button
                    onClick={() => setShowBarcodeBidId(bid.id)}
                    className="flex items-center gap-2 px-6 py-3 bg-[#1A3626] hover:bg-amber-600 text-white font-bold text-sm rounded-full shadow-md transition-all active:scale-95 shrink-0"
                  >
                    <QrCode className="w-4 h-4" /> Tampilkan Kode BAST
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Section: Bursa Penawaran ────────────────────────────────────────── */}
      {board.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-16 text-center border border-[#EAE5D9] shadow-sm relative overflow-hidden flex flex-col items-center justify-center min-h-[400px]">
          <div className="absolute inset-0 bg-[#FAFAF8] opacity-50"></div>
          <div className="relative z-10 flex flex-col items-center">
            {/* Radar Animation */}
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-2 border-amber-500/20 rounded-full"></div>
              <div className="absolute inset-2 border border-amber-500/20 rounded-full"></div>
              <div className="absolute inset-6 border border-amber-500/20 rounded-full bg-amber-500/5"></div>
              <div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-amber-500 to-transparent origin-left animate-[spin_3s_linear_infinite] z-0"></div>
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="bg-white p-4 rounded-full shadow-md border border-[#EAE5D9]">
                  <Handshake className="w-8 h-8 text-amber-600" />
                </div>
              </div>
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#1A3626] mb-3">Memindai Permintaan...</h3>
            <p className="text-[#1A3626]/60 max-w-sm font-medium leading-relaxed">Sistem kami memantau permintaan komoditas secara real-time. Peluang baru akan otomatis muncul di sini.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {board.map(item => (
            <div key={item.id} className={styles.rfqCard}>
              <div className="absolute top-0 right-0 p-5 flex flex-col gap-2 items-end">
                {submittedRequestIds.includes(item.id) ? (
                  <div className="bg-green-100 text-green-700 border border-green-200 text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm uppercase tracking-widest">
                    <CheckCircle2 className="w-3 h-3" />
                    Sudah Ditawar
                  </div>
                ) : (
                  <div className="bg-[#FAFAF8] text-[#1A3626] border border-[#EAE5D9] text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm uppercase tracking-widest">
                    <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                    Sisa 2 Hari
                  </div>
                )}
              </div>
              <span className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-2">{item.category}</span>
              <h3 className="font-serif font-bold text-2xl text-[#1A3626] pr-28 mb-5 leading-snug">{item.item_name}</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-2 bg-[#FAFAF8] p-5 rounded-xl border border-[#EAE5D9]">
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Kebutuhan</p>
                  <p className="font-bold text-[#1A3626] text-lg">{item.volume} <span className="text-sm font-medium text-[#1A3626]/60">unit</span></p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1">Anggaran</p>
                  <p className="font-serif font-bold text-amber-600 text-lg">{formatRupiah(Number(item.budget_limit))}</p>
                </div>
              </div>
              
              {item.notes && <div className={styles.rfqNotes}>"{item.notes}"</div>}
              
              <div className="mt-auto pt-4">
                {submittedRequestIds.includes(item.id) ? (
                  <div className="w-full py-4 bg-gray-100 text-gray-500 border border-gray-300 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                    ✓ Penawaran Terkirim
                  </div>
                ) : (
                  <button
                    onClick={() => openBidModal(item)}
                    className="w-full py-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Handshake className="w-5 h-5" /> Ajukan Penawaran
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal: Kirim Penawaran ──────────────────────────────────────────── */}
      {activeRfq && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={styles.modalBox}>
            <h2 className="text-2xl font-serif font-bold text-[#1A3626] mb-2">Penawaran Harga</h2>
            <p className="text-sm text-[#1A3626]/60 mb-8 font-medium">Bursa: <span className="font-bold text-[#1A3626]">{activeRfq.item_name}</span> ({activeRfq.volume} unit)</p>
            <form onSubmit={submitBid} className="space-y-8">
              <div>
                <label className="block mb-3 text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest">Harga Jual per Satuan</label>
                <div className="bg-[#FAFAF8] p-8 rounded-2xl border border-[#EAE5D9] shadow-inner">
                  <div className="text-center mb-8">
                    <span className="text-4xl font-serif font-bold text-[#1A3626]">{formatRupiah(bidPrice || 0)}</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max={activeRfq.budget_limit} 
                    step="100"
                    className="w-full h-2 bg-[#EAE5D9] rounded-lg appearance-none cursor-pointer accent-[#1A3626]"
                    value={bidPrice || 0}
                    onChange={(e) => setBidPrice(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-[10px] text-[#1A3626]/50 mt-4 font-bold uppercase tracking-widest">
                    <span>Min: Rp 100</span>
                    <span>Max: {formatRupiah(activeRfq.budget_limit)}</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="block mb-3 text-xs font-bold text-[#1A3626]/70 uppercase tracking-widest">Catatan Penawaran (Opsional)</label>
                <textarea className="w-full min-h-[120px] px-5 py-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none resize-none" placeholder="Deskripsikan keunggulan kualitas komoditas, kesiapan stok, atau layanan pengiriman Anda..."
                  value={bidNotes} onChange={(e) => setBidNotes(e.target.value)} />
              </div>
              {bidError && <p className={styles.bidErrorBox}>{bidError}</p>}
              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setActiveRfq(null)} className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold transition-colors" disabled={isSubmitting}>Batalkan</button>
                <button type="submit" className="flex-1 py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md transition-all active:scale-95 flex items-center justify-center" disabled={isSubmitting || !bidPrice}>
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Kirim Penawaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Verifikasi Bukti DP ──────────────────────────────────────── */}
      {dpVerifyBid && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EAE5D9] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6 pb-5 border-b border-[#EAE5D9]">
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#1A3626]">Bukti Transfer DP</h2>
                <p className="text-sm text-[#1A3626]/60 mt-1 font-medium">{dpVerifyBid.item_name}</p>
              </div>
              <button
                onClick={() => setDpVerifyBid(null)}
                disabled={isDpConfirming}
                className="p-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/40 transition-colors disabled:opacity-30"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Info DP */}
            <div className="bg-[#FAFAF8] rounded-2xl p-4 border border-[#EAE5D9] mb-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#1A3626]/60">Jumlah DP</span>
                <span className="font-serif font-bold text-[#1A3626] text-lg">
                  {formatRupiah(Number(dpVerifyBid.dp_amount ?? 0))}
                </span>
              </div>
            </div>

            {/* Gambar Bukti Transfer */}
            {dpVerifyBid.dp_receipt_url ? (
              <div className="rounded-2xl overflow-hidden border border-[#EAE5D9] mb-6 bg-[#FAFAF8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dpVerifyBid.dp_receipt_url}
                  alt="Bukti Transfer DP"
                  className="w-full object-contain max-h-80"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect width="100" height="100" fill="%23f0f0f0"/%3E%3Ctext x="50" y="55" font-size="12" text-anchor="middle" fill="%23999"%3EGambar tidak tersedia%3C/text%3E%3C/svg%3E'
                  }}
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#EAE5D9] bg-[#FAFAF8] p-12 text-center mb-6">
                <p className="text-[#1A3626]/40 font-medium text-sm">Bukti transfer tidak tersedia</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setDpVerifyBid(null)}
                disabled={isDpConfirming}
                className="flex-1 py-4 rounded-full bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] text-[#1A3626] font-bold transition-colors disabled:opacity-50"
              >
                Tutup
              </button>
              <button
                onClick={() => confirmDp(dpVerifyBid.id)}
                disabled={isDpConfirming}
                className="flex-1 py-4 rounded-full text-white font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:transform-none"
                style={{ backgroundColor: isDpConfirming ? '#2d6a4f' : '#1b4d3e' }}
                onMouseEnter={e => { if (!isDpConfirming) (e.target as HTMLButtonElement).style.backgroundColor = '#2d6a4f' }}
                onMouseLeave={e => { if (!isDpConfirming) (e.target as HTMLButtonElement).style.backgroundColor = '#1b4d3e' }}
              >
                {isDpConfirming ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                ) : (
                  <><CheckCircle2 className="w-5 h-5" /> Konfirmasi & Proses Pesanan</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Kode Pengiriman BAST ──────────────────────────────────────── */}
      {showBarcodeBidId && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EAE5D9] p-8 shadow-2xl text-center">
            <h2 className="text-2xl font-serif font-bold text-[#1A3626] mb-2">Berita Acara Serah Terima</h2>
            <p className="text-sm text-[#1A3626]/60 mb-8 font-medium">Tunjukkan kode ini kepada Customer saat barang tiba di tujuan.</p>
            
            <div className="bg-[#FAFAF8] p-6 rounded-2xl border border-[#EAE5D9] shadow-inner mb-8 flex justify-center overflow-hidden">
              <BASTBarcode value={showBarcodeBidId} />
            </div>
            
            <button
              onClick={() => setShowBarcodeBidId(null)}
              className="w-full py-4 rounded-full bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] font-bold shadow-md transition-all active:scale-95"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

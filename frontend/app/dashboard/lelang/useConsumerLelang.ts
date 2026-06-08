'use client'

import { useState, useEffect } from 'react'
import { api, BidComparison, RFQ } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DpPaymentBid {
  bidId: string
  storeName: string
  totalCost: number
  bankName: string | null
  accountNumber: string | null
  accountOwner: string | null
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useConsumerLelang() {
  const router = useRouter()
  const [requests, setRequests] = useState<RFQ[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [evalRequestId, setEvalRequestId] = useState<string | null>(null)
  const [evalBids, setEvalBids] = useState<BidComparison[]>([])
  const [isEvalLoading, setIsEvalLoading] = useState(false)
  const [isAccepting, setIsAccepting] = useState<string | null>(null)

  // DP payment state
  const [dpBid, setDpBid] = useState<DpPaymentBid | null>(null)
  const [dpFile, setDpFile] = useState<File | null>(null)
  const [isDpUploading, setIsDpUploading] = useState(false)
  const [dpError, setDpError] = useState<string | null>(null)

  // BAST Scanner state
  const [showScannerForBidId, setShowScannerForBidId] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)

  // Pelunasan state
  const [pelunasanBid, setPelunasanBid] = useState<DpPaymentBid | null>(null)
  const [pelunasanFile, setPelunasanFile] = useState<File | null>(null)
  const [isPelunasanUploading, setIsPelunasanUploading] = useState(false)
  const [pelunasanError, setPelunasanError] = useState<string | null>(null)

  useEffect(() => { loadRequests() }, [])

  const loadRequests = async () => {
    try {
      const res = await api.bidding.myRequests()
      setRequests(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const openEval = async (reqId: string) => {
    setEvalRequestId(reqId)
    setIsEvalLoading(true)
    try {
      const res = await api.bidding.listBids(reqId)
      setEvalBids(res.bids)
    } catch (err) {
      alert('Gagal memuat daftar penawaran')
      setEvalRequestId(null)
    } finally {
      setIsEvalLoading(false)
    }
  }

  /** Buka modal DP — dipanggil saat customer klik "Terima Tawaran" */
  const openDpModal = (bid: BidComparison) => {
    setDpBid({
      bidId: bid.id,
      storeName: bid.store_name,
      totalCost: bid.total_cost,
      bankName: bid.bank_name ?? null,
      accountNumber: bid.account_number ?? null,
      accountOwner: bid.account_owner ?? null,
    })
    setDpFile(null)
    setDpError(null)
  }

  /** Submit DP: upload bukti ke storage lalu update tabel bids */
  const submitDp = async () => {
    if (!dpBid) return
    if (!dpFile) {
      setDpError('Harap pilih file bukti transfer')
      return
    }

    setIsDpUploading(true)
    setDpError(null)

    try {
      const ext = dpFile.name.split('.').pop() ?? 'jpg'
      const path = `dp/${dpBid.bidId}-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('bukti_pembayaran')
        .upload(path, dpFile, { upsert: true })

      if (uploadError) {
        throw new Error('Gagal upload bukti transfer: ' + uploadError.message)
      }

      const { data: urlData } = supabase.storage
        .from('bukti_pembayaran')
        .getPublicUrl(path)

      const publicUrl = urlData?.publicUrl
      if (!publicUrl) throw new Error('Gagal mendapatkan URL bukti transfer')

      const dpAmount = dpBid.totalCost * 0.5

      const { data: updateData, error: updateError } = await supabase
        .from('bids')
        .update({
          dp_receipt_url: publicUrl,
          dp_amount: dpAmount,
          payment_status: 'menunggu_verifikasi_dp',
        })
        .eq('id', dpBid.bidId)
        .select()

      if (updateError) {
        throw new Error('Gagal menyimpan data DP: ' + updateError.message)
      }

      if (!updateData || updateData.length === 0) {
        throw new Error('Gagal menyimpan data DP: Akses ditolak atau penawaran tidak ditemukan.')
      }

      // Sukses — tutup modal
      setDpBid(null)
      setDpFile(null)

      // Refresh data
      loadRequests()
      if (evalRequestId) {
        openEval(evalRequestId)
      }

      router.refresh()

      // Pindahkan alert ke baris paling akhir
      alert('Bukti pembayaran berhasil dikirim dan menunggu verifikasi supplier')
    } catch (err: any) {
      setDpError(err.message || 'Terjadi kesalahan, coba lagi.')
    } finally {
      setIsDpUploading(false)
    }
  }

  /** Scan BAST sukses - ubah is_delivered = true */
  const handleScanSuccess = async (decodedText: string, expectedBidId: string) => {
    if (decodedText !== expectedBidId) {
      alert('QR Code tidak valid untuk pesanan ini')
      return false
    }

    setIsScanning(true)
    try {
      const { error } = await supabase
        .from('bids')
        .update({ is_delivered: true })
        .eq('id', expectedBidId)

      if (error) throw new Error(error.message)

      alert('Barang berhasil diterima!')
      setShowScannerForBidId(null)
      loadRequests()
      router.refresh()
      return true
    } catch (err: any) {
      alert('Gagal mengupdate status: ' + err.message)
      return false
    } finally {
      setIsScanning(false)
    }
  }

  /** Buka modal Pelunasan */
  const openPelunasanModal = (bid: any) => {
    setPelunasanBid({
      bidId: bid.id,
      storeName: bid.store?.store_name || 'Supplier',
      totalCost: bid.bid_price * (bid.volume || 1), // Using total directly if available, or calc
      bankName: bid.store?.bank_name ?? null,
      accountNumber: bid.store?.account_number ?? null,
      accountOwner: bid.store?.account_owner ?? null,
    })
    setPelunasanFile(null)
    setPelunasanError(null)
  }

  /** Submit Pelunasan */
  const submitPelunasan = async (volume: number) => {
    if (!pelunasanBid) return
    if (!pelunasanFile) {
      setPelunasanError('Harap pilih file bukti transfer pelunasan')
      return
    }

    setIsPelunasanUploading(true)
    setPelunasanError(null)

    try {
      const ext = pelunasanFile.name.split('.').pop() ?? 'jpg'
      const path = `pelunasan/${pelunasanBid.bidId}-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('bukti_pembayaran')
        .upload(path, pelunasanFile, { upsert: true })

      if (uploadError) {
        throw new Error('Gagal upload bukti transfer: ' + uploadError.message)
      }

      const { data: urlData } = supabase.storage
        .from('bukti_pembayaran')
        .getPublicUrl(path)

      const publicUrl = urlData?.publicUrl
      if (!publicUrl) throw new Error('Gagal mendapatkan URL bukti transfer')

      const { error: updateError } = await supabase
        .from('bids')
        .update({
          final_receipt_url: publicUrl,
          payment_status: 'menunggu_verifikasi_pelunasan',
        })
        .eq('id', pelunasanBid.bidId)

      if (updateError) {
        throw new Error('Gagal menyimpan data Pelunasan: ' + updateError.message)
      }

      setPelunasanBid(null)
      setPelunasanFile(null)
      loadRequests()
      router.refresh()
      alert('Bukti pelunasan berhasil dikirim dan menunggu verifikasi supplier')
    } catch (err: any) {
      setPelunasanError(err.message || 'Terjadi kesalahan, coba lagi.')
    } finally {
      setIsPelunasanUploading(false)
    }
  }

  // acceptBid tetap ada untuk kompatibilitas ke depan, tapi sekarang tidak dipakai di UI
  const acceptBid = async (bidId: string, paymentMethod: 'va' | 'qris') => {
    if (!evalRequestId) return
    setIsAccepting(bidId)
    try {
      const res = await api.bidding.acceptBid(evalRequestId, {
        bid_id: bidId,
        payment_method: paymentMethod,
        delivery_address: 'Sesuai dengan alamat profil saya (Bidding System)',
      })
      alert('Penawaran diterima! Pesanan telah dibuat.')
      setEvalRequestId(null)
    } catch (err: any) {
      alert(err.message || 'Gagal menerima penawaran')
    } finally {
      setIsAccepting(null)
    }
  }

  return {
    requests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval, acceptBid,
    // DP payment
    dpBid, setDpBid,
    dpFile, setDpFile,
    isDpUploading,
    dpError, setDpError,
    openDpModal,
    submitDp,
    // Scanner
    showScannerForBidId, setShowScannerForBidId,
    isScanning,
    handleScanSuccess,
    // Pelunasan
    pelunasanBid, setPelunasanBid,
    pelunasanFile, setPelunasanFile,
    isPelunasanUploading,
    pelunasanError, setPelunasanError,
    openPelunasanModal,
    submitPelunasan,
  }
}

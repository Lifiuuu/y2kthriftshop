'use client'

import { Loader2, Plus, Clock, FileText, Navigation, CheckCircle, Filter, CreditCard, ArrowLeft, MapPin, Store as StoreIcon, CheckCircle2, X, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useConsumerLelang, STATUS_OPTIONS } from './useConsumerLelang'
import { getAdminFee, getServiceFee, computeGrandTotal, deliveryFee } from '@/lib/orderPricing'

export interface UserAddress {
  id: string
  user_id: string
  label: string
  full_address: string
  latitude: number
  longitude: number
  is_default: boolean
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'id' } }
    )
    const data = await res.json()
    return data.display_name || ''
  } catch {
    return ''
  }
}

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false })

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  requestCard: 'bg-white p-5 border border-[#EAE5D9] shadow-sm rounded-3xl mb-0 hover:shadow-xl transition-all flex flex-col h-full',
  requestMeta: 'grid grid-cols-2 gap-4 py-4 border-y border-[#EAE5D9] mb-4 bg-[#FAFAF8] rounded-2xl px-5 mt-4 flex-1',
  evalTable: 'w-full text-left border-collapse',
  evalThead: 'bg-[#1A3626] text-[#F4EFE6] text-xs uppercase tracking-widest border-y border-[#2A4A38] font-bold',
  evalRow: 'border-b border-[#EAE5D9] hover:bg-[#FAFAF8] transition-colors',
  modalBox: 'modal max-h-[90vh] overflow-y-auto max-w-5xl w-full bg-white border border-[#EAE5D9] !p-8 !rounded-[2rem] shadow-2xl',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

// ── Delivery Address Modal ────────────────────────────────────────────────────
// Lightweight modal to collect delivery address before accepting a bid

function AcceptBidModal({
  bidId,
  rfqId,
  storeName,
  totalCost,
  distanceKm,
  deliveryFeePerKm,
  onConfirm,
  onClose,
  isAccepting,
}: {
  bidId: string
  rfqId: string
  storeName: string
  totalCost: number
  distanceKm: number | null
  deliveryFeePerKm: number | null
  onConfirm: (bidId: string, rfqId: string, address: string) => void
  onClose: () => void
  isAccepting: string | null
}) {
  const { session } = useAuth()
  const [address, setAddress] = useState('')

  // ── Address modal state ───────────────────────────────────────────────────
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [addressModalTab, setAddressModalTab] = useState<'list' | 'add'>('list')
  const [allAddresses, setAllAddresses] = useState<UserAddress[]>([])
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null)
  const [newLabel, setNewLabel] = useState('')
  const [newFullAddress, setNewFullAddress] = useState('')
  const [newLat, setNewLat] = useState(0)
  const [newLng, setNewLng] = useState(0)
  const [isGeoLoading, setIsGeoLoading] = useState(false)
  const [isSavingAddress, setIsSavingAddress] = useState(false)
  const [newAddressError, setNewAddressError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!session?.user?.id) return

      const { data, error: fetchError } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', session.user.id)

      if (!fetchError && data && data.length > 0) {
        const addresses = data as UserAddress[]
        setAllAddresses(addresses)
        const def = addresses.find(a => a.is_default) || addresses[0]
        if (def) {
          setSelectedAddress(def)
          setAddress(def.full_address)
        }
      }
    }
    fetchAddresses()
  }, [session?.user?.id])

  const openModal = () => {
    setAddressModalTab('list')
    setIsAddressModalOpen(true)
  }

  const handleSelectAddress = (addr: UserAddress) => {
    setSelectedAddress(addr)
    setAddress(addr.full_address)
    setIsAddressModalOpen(false)
  }

  const handleMapChange = async (lat: number, lng: number) => {
    setNewLat(lat)
    setNewLng(lng)
    const addr = await reverseGeocode(lat, lng)
    if (addr) setNewFullAddress(addr)
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) return
    setIsGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setNewLat(lat)
        setNewLng(lng)
        const addr = await reverseGeocode(lat, lng)
        if (addr) setNewFullAddress(addr)
        setIsGeoLoading(false)
      },
      () => setIsGeoLoading(false)
    )
  }

  const handleSaveNewAddress = async () => {
    setNewAddressError(null)
    if (!newLabel.trim()) {
      setNewAddressError('Label alamat wajib diisi')
      return
    }
    if (!newFullAddress.trim()) {
      setNewAddressError('Pilih lokasi pada peta atau gunakan lokasi saat ini')
      return
    }
    if (!session?.user?.id) return

    setIsSavingAddress(true)
    try {
      const { data, error: insertError } = await supabase
        .from('user_addresses')
        .insert({
          user_id: session.user.id,
          label: newLabel.trim(),
          full_address: newFullAddress.trim(),
          latitude: newLat,
          longitude: newLng,
          is_default: false,
        })
        .select()
        .single()

      if (insertError) throw insertError

      const newAddr = data as UserAddress
      setAllAddresses(prev => [...prev, newAddr])
      setSelectedAddress(newAddr)
      setAddress(newAddr.full_address)
      setIsAddressModalOpen(false)

      setNewLabel('')
      setNewFullAddress('')
      setNewLat(0)
      setNewLng(0)
    } catch (err: any) {
      setNewAddressError(err.message || 'Gagal menyimpan alamat. Coba lagi.')
    } finally {
      setIsSavingAddress(false)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-[60] flex flex-col bg-[#F4EFE6] overflow-y-auto">
        <div className="max-w-6xl mx-auto w-full p-4 md:p-8 font-sans pb-20">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-white text-[#1A3626]/60 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Checkout Lelang</h1>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* ── Delivery Address Card ────────────────────────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] overflow-hidden relative">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-[repeating-linear-gradient(45deg,#1A3626,#1A3626_10px,#F4EFE6_10px,#F4EFE6_20px,transparent_20px,transparent_30px,transparent_30px,transparent_40px)]"></div>
              <div className="p-6 md:p-8 pt-8">
                <h2 className="text-lg font-serif font-bold flex items-center gap-2.5 mb-4 text-[#1A3626]">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  Alamat Pengiriman
                </h2>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {selectedAddress ? (
                    <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-4 text-[#1A3626]">
                      <span className="font-bold whitespace-nowrap bg-[#F4EFE6] px-3 py-1 rounded-full text-xs self-start md:self-auto">{selectedAddress.label}</span>
                      <span className="text-[#1A3626]/70 leading-relaxed text-sm">{selectedAddress.full_address}</span>
                    </div>
                  ) : (
                    <div className="flex-1 text-[#1A3626]/50 font-medium text-sm">Anda belum memilih lokasi tujuan.</div>
                  )}
                  
                  <button onClick={openModal} className="text-sm font-bold text-[#1A3626] hover:text-amber-600 whitespace-nowrap border border-[#EAE5D9] hover:border-amber-200 px-4 py-2 rounded-full transition-colors self-start md:self-auto">
                    {selectedAddress ? 'Ubah Lokasi' : 'Pilih Lokasi'}
                  </button>
                </div>
              </div>
            </div>

            {/* ── Product List (Store Summary) ─────────────────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] overflow-hidden">
              <div className="flex items-center gap-3 font-serif font-bold text-[#1A3626] text-lg p-5 border-b border-[#EAE5D9] bg-[#FAFAF8]">
                <div className="w-8 h-8 rounded-full bg-[#1A3626] flex items-center justify-center border border-[#2A4A38]">
                  <StoreIcon className="w-4 h-4 text-[#F4EFE6]" />
                </div>
                <span>{storeName}</span>
              </div>
              <div className="p-5 md:p-6 flex justify-between items-center bg-[#F4EFE6]/50">
                <span className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">Total Penawaran Komoditas</span>
                <span className="text-2xl font-serif font-bold text-[#1A3626]">{formatRupiah(totalCost)}</span>
              </div>
            </div>

            {/* ── Payment Method ─────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <h2 className="text-lg font-serif font-bold text-[#1A3626] w-48 shrink-0">
                  Opsi Pembayaran
                </h2>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-4">
                    <div className="relative group">
                      <button className="px-6 py-3 rounded-xl border-2 text-sm font-bold transition-all relative overflow-hidden border-[#1A3626] text-[#1A3626] bg-[#F4EFE6]/50 shadow-sm cursor-default">
                        Pembayaran Online (Xendit)
                        <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[20px] border-b-[20px] border-l-transparent border-b-[#1A3626]">
                          <CheckCircle className="w-3 h-3 text-[#F4EFE6] absolute right-[-18px] bottom-[-18px]" />
                        </div>
                      </button>
                    </div>
                  </div>
                  <div className="mt-6 p-5 bg-[#FAFAF8] rounded-xl border border-[#EAE5D9] text-sm text-[#1A3626]/70 leading-relaxed font-medium">
                    Pesanan lelang ini memerlukan <span className="font-semibold text-[#1A3626]">pembayaran penuh (100%)</span> di awal. Anda akan diarahkan ke halaman pembayaran Xendit untuk menyelesaikan pembayaran via Transfer Bank (VA), QRIS, atau E-Wallet.
                  </div>
                </div>
              </div>
            </div>

            {/* ── Final Summary & Checkout ───────────────────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] overflow-hidden">
              <div className="p-6 md:p-8 flex flex-col items-end border-b border-[#EAE5D9]">
                <div className="w-full md:w-96 space-y-3.5 text-sm">
                  <div className="flex justify-between text-[#1A3626]/70 font-medium">
                    <span>Total Estimasi Komoditas</span>
                    <span className="font-serif font-bold text-[#1A3626]">{formatRupiah(totalCost)}</span>
                  </div>
                  <div className="flex justify-between text-[#1A3626]/70 font-medium">
                    <span>Total Estimasi Logistik</span>
                    <span className="font-serif font-bold text-[#1A3626]">{formatRupiah(deliveryFee(distanceKm || 0, deliveryFeePerKm))}</span>
                  </div>
                  
                  {getAdminFee('va') > 0 && (
                    <div className="flex justify-between text-[#1A3626]/70 font-medium">
                      <span className="flex items-center gap-1">Biaya Admin <span className="text-[10px] text-[#1A3626]/40 uppercase tracking-widest">(Gateway)</span></span>
                      <span className="font-serif font-bold text-[#1A3626]">{formatRupiah(getAdminFee('va'))}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#1A3626]/70 font-medium">
                    <span>Biaya Layanan Platform</span>
                    <span className="font-serif font-bold text-[#1A3626]">{formatRupiah(getServiceFee())}</span>
                  </div>

                  <div className="flex justify-between items-end pt-5 mt-3 border-t border-[#EAE5D9]">
                    <span className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-1">Total Pembayaran</span>
                    <span className="text-3xl font-serif font-bold text-amber-600 leading-none">
                      {formatRupiah(computeGrandTotal(totalCost, deliveryFee(distanceKm || 0, deliveryFeePerKm), 'va'))}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-[#F4EFE6] p-6 flex justify-end">
                <button 
                  onClick={() => { if (address.trim()) onConfirm(bidId, rfqId, address.trim()) }}
                  disabled={!address.trim() || isAccepting === bidId}
                  className="px-12 py-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full shadow-lg transition-all font-bold text-sm tracking-wide flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[240px] disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
                >
                  {isAccepting === bidId ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Selesaikan Pembayaran'}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ══ Address Modal ══════════════════════════════════════════════════ */}
      {isAddressModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddressModalOpen(false) }}
        >
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col border border-[#EAE5D9]">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#EAE5D9] bg-[#FAFAF8] rounded-t-[2rem] shrink-0">
              <h3 className="text-xl font-serif font-bold text-[#1A3626]">Pilih Lokasi Tujuan</h3>
              <button
                onClick={() => setIsAddressModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#EAE5D9] text-[#1A3626]/50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-[#EAE5D9] shrink-0 px-6 pt-2 bg-white">
              <button
                onClick={() => setAddressModalTab('list')}
                className={`pb-4 px-2 mr-8 text-xs uppercase tracking-widest font-bold border-b-2 transition-colors ${addressModalTab === 'list'
                  ? 'border-[#1A3626] text-[#1A3626]'
                  : 'border-transparent text-[#1A3626]/40 hover:text-[#1A3626]/70'
                }`}
              >
                Daftar Lokasi
              </button>
              <button
                onClick={() => setAddressModalTab('add')}
                className={`pb-4 px-2 text-xs uppercase tracking-widest font-bold border-b-2 transition-colors ${addressModalTab === 'add'
                  ? 'border-[#1A3626] text-[#1A3626]'
                  : 'border-transparent text-[#1A3626]/40 hover:text-[#1A3626]/70'
                }`}
              >
                Lokasi Baru
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 p-6 bg-white">

              {/* ── Tab: Pilih Alamat ─────────────────────────────────── */}
              {addressModalTab === 'list' && (
                <div className="space-y-4">
                  {allAddresses.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-[#F4EFE6] flex items-center justify-center mx-auto mb-4 border border-[#EAE5D9]">
                        <MapPin className="w-8 h-8 text-amber-600" />
                      </div>
                      <p className="font-serif text-lg font-bold text-[#1A3626] mb-1">Belum ada lokasi tersimpan</p>
                      <p className="text-sm text-[#1A3626]/60 mb-6">Daftarkan lokasi tujuan agar proses pemesanan lebih cepat.</p>
                      <button
                        onClick={() => setAddressModalTab('add')}
                        className="px-6 py-2.5 bg-[#1A3626] text-[#F4EFE6] rounded-full text-sm font-bold tracking-wide hover:bg-amber-600 transition-colors shadow-md"
                      >
                        <Plus className="w-4 h-4 inline-block mr-1.5" />
                        Tambah Lokasi Baru
                      </button>
                    </div>
                  ) : (
                    allAddresses.map((addr) => {
                      const isActive = selectedAddress?.id === addr.id
                      return (
                        <button
                          key={addr.id}
                          onClick={() => handleSelectAddress(addr)}
                          className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${isActive
                            ? 'border-[#1A3626] bg-[#F4EFE6]/30'
                            : 'border-[#EAE5D9] hover:border-amber-200 hover:bg-[#FAFAF8]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <span className={`inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2 ${isActive
                                ? 'bg-[#1A3626] text-[#F4EFE6]'
                                : 'bg-[#EAE5D9] text-[#1A3626]'
                              }`}>
                                {addr.label}
                              </span>
                              {addr.is_default && (
                                <span className="ml-2 inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                                  Utama
                                </span>
                              )}
                              <p className="text-sm font-medium text-[#1A3626]/80 leading-relaxed">{addr.full_address}</p>
                            </div>
                            {isActive && <CheckCircle2 className="w-6 h-6 text-[#1A3626] shrink-0 mt-1" />}
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              )}

              {/* ── Tab: Tambah Alamat Baru ───────────────────────────── */}
              {addressModalTab === 'add' && (
                <div className="space-y-5">
                  {/* Label Input */}
                  <div>
                    <label className="block text-xs font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Penanda Lokasi <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-sm font-medium text-[#1A3626] placeholder:text-[#1A3626]/30"
                      placeholder="contoh: Rumah, Gudang, Restoran"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                    />
                  </div>

                  {/* Get Current Location Button */}
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={isGeoLoading}
                    className="w-full flex items-center justify-center gap-2 border-2 border-[#1A3626] text-[#1A3626] hover:bg-[#F4EFE6] py-3 rounded-full font-bold text-sm tracking-wide transition-colors"
                  >
                    {isGeoLoading
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Navigation className="w-4 h-4" />
                    }
                    Lacak Titik Saat Ini
                  </button>

                  {/* Map */}
                  <div className="rounded-xl overflow-hidden border-2 border-[#EAE5D9]">
                    <MapPicker
                      lat={newLat}
                      lng={newLng}
                      onChange={handleMapChange}
                    />
                  </div>

                  <p className="text-[10px] text-[#1A3626]/40 uppercase tracking-widest text-center font-bold">Geser penanda merah pada peta untuk titik presisi</p>

                  {/* Full Address (auto-populated) */}
                  <div>
                    <label className="block text-xs font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Detail Alamat</label>
                    <textarea
                      className="w-full px-4 py-3 bg-[#FAFAF8] border border-[#EAE5D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-sm font-medium text-[#1A3626] min-h-[100px] resize-none"
                      placeholder="Detail patokan atau nomor jalan..."
                      value={newFullAddress}
                      onChange={(e) => setNewFullAddress(e.target.value)}
                    />
                  </div>

                  {/* Inline error */}
                  {newAddressError && (
                    <p className="text-sm font-bold text-red-600 bg-red-50 px-3 py-2 rounded-lg flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> {newAddressError}
                    </p>
                  )}

                  {/* Save Button */}
                  <button
                    onClick={handleSaveNewAddress}
                    disabled={isSavingAddress}
                    className="w-full py-4 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md mt-2 flex justify-center"
                  >
                    {isSavingAddress ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Simpan Lokasi'}
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerBiddingPage() {
  const {
    filteredRequests, isLoading,
    evalRequestId, setEvalRequestId,
    evalBids, isEvalLoading,
    isAccepting,
    openEval,
    acceptBid,
    categoryFilter, setCategoryFilter,
    statusFilter, setStatusFilter,
    categories,
  } = useConsumerLelang()

  // State for the accept bid modal (address collection)
  const [acceptModal, setAcceptModal] = useState<{
    bidId: string; rfqId: string; storeName: string; totalCost: number; distanceKm: number | null; deliveryFeePerKm: number | null
  } | null>(null)

  const handleAcceptConfirm = async (bidId: string, rfqId: string, address: string) => {
    const order = await acceptBid(bidId, rfqId, address)
    setAcceptModal(null)
    if (order) {
      if (order.payment_url) {
        window.location.href = order.payment_url
      } else {
        window.location.href = '/dashboard/pesanan'
      }
    }
  }

  return (
    <div className="font-sans">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-[#1A3626] p-8 md:p-10 rounded-[2rem] shadow-xl border border-[#2A4A38] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#F4EFE6 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute bottom-0 left-10 w-40 h-40 bg-amber-600/30 rounded-full translate-y-1/2 blur-3xl pointer-events-none" />

        <div className="relative z-10 text-[#F4EFE6]">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard" className="p-2 bg-[#F4EFE6]/10 rounded-full text-[#F4EFE6] hover:bg-[#F4EFE6]/20 transition-colors shrink-0 backdrop-blur-sm border border-[#F4EFE6]/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border border-amber-500/30 backdrop-blur-md">
              <Navigation className="w-3.5 h-3.5" /> Pemasok Jarak Jauh
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold tracking-tight mb-3">Bursa Lelang Komoditas</h1>
          <p className="text-[#F4EFE6]/70 font-medium max-w-md">Buat permintaan lelang baru dan bandingkan tawaran terbaik dari berbagai produsen sekitar Anda.</p>
        </div>
        <Link href="/dashboard/lelang/buat" className="bg-[#F4EFE6] text-[#1A3626] rounded-full shadow-lg hover:-translate-y-1 hover:shadow-xl hover:bg-amber-600 hover:text-[#F4EFE6] transition-all font-bold px-8 py-4 text-sm tracking-wide relative z-10 flex items-center gap-2 border border-[#EAE5D9]">
          <Plus className="w-5 h-5" /> Buat Lelang Baru
        </Link>
      </div>

      {/* Tasks 5.7–5.8: Filter Bar ─────────────────────────────────────────── */}
      <div className="bg-white border border-[#EAE5D9] rounded-2xl px-6 py-4 mb-8 flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm">
        <div className="flex items-center gap-2 text-[#1A3626]/50 font-bold text-sm shrink-0">
          <Filter className="w-4 h-4" /> Filter:
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="border border-[#EAE5D9] rounded-full px-4 py-2 text-sm text-[#1A3626] font-medium bg-[#FAFAF8] focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none cursor-pointer hover:border-amber-400 transition-colors"
          >
            {categories.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Status filter toggle */}
          <div className="flex gap-1 bg-[#FAFAF8] border border-[#EAE5D9] rounded-full p-1">
            {STATUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${statusFilter === opt.value
                  ? 'bg-[#1A3626] text-[#F4EFE6] shadow-sm'
                  : 'text-[#1A3626]/50 hover:text-[#1A3626]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Clear filters */}
          {(categoryFilter || statusFilter !== 'all') && (
            <button
              onClick={() => { setCategoryFilter(''); setStatusFilter('all') }}
              className="px-4 py-2 rounded-full text-xs font-bold text-amber-600 hover:bg-amber-50 border border-amber-200 transition-all"
            >
              ✕ Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white border border-[#EAE5D9] rounded-[2rem] p-12 text-center flex flex-col items-center justify-center min-h-[40vh] shadow-sm">
          <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
            <FileText className="w-10 h-10 text-amber-600" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Tidak ada lelang ditemukan</h3>
          <p className="mt-3 mb-8 max-w-md mx-auto text-[#1A3626]/60 text-sm leading-relaxed">
            {categoryFilter || statusFilter !== 'all'
              ? 'Tidak ada lelang yang cocok dengan filter ini. Coba ubah filter atau reset.'
              : 'Anda belum pernah membuat permintaan lelang. Gunakan fitur ini untuk pengadaan skala besar.'}
          </p>
          <Link href="/dashboard/lelang/buat" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md">Mulai Buat Lelang</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map(req => {
            const isClosed = req.status === 'closed'
            const deadlineDate = new Date(req.deadline)
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const diffTime = deadlineDate.getTime() - today.getTime()
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            
            let deadlineText = ""
            if (diffDays > 0) {
              deadlineText = `Sisa ${diffDays} Hari`
            } else if (diffDays === 0) {
              deadlineText = "Hari ini"
            } else {
              deadlineText = "Berakhir"
            }

            return (
              <div key={req.id} className={styles.requestCard}>
                <div className="flex flex-col justify-between items-start mb-2 gap-4">
                  <div>
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase mb-3 ${isClosed ? 'bg-gray-100 text-gray-600 border border-gray-300' : 'bg-[#1A3626]/10 text-[#1A3626] border border-[#1A3626]/20'}`}>
                      {isClosed ? 'Lelang Ditutup' : 'Lelang Terbuka'}
                    </span>
                    <h3 className="font-serif font-bold text-xl text-[#1A3626] line-clamp-2">{req.item_name}</h3>
                  </div>
                  <div className="text-left w-full bg-[#F4EFE6] px-5 py-3 rounded-2xl border border-[#EAE5D9] shadow-sm mt-1">
                    <div className="text-[10px] text-[#1A3626]/50 font-bold uppercase tracking-widest mb-1">Batas Anggaran</div>
                    <div className="text-amber-600 font-serif font-bold text-2xl leading-none mb-1">{formatRupiah(req.budget_limit)}</div>
                    <div className="text-[10px] text-[#1A3626]/40 font-medium">total keseluruhan</div>
                  </div>
                </div>

                <div className={styles.requestMeta}>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Volume</p><p className="font-serif font-bold text-base text-[#1A3626]">{req.volume}</p></div>
                  <div><p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Komoditas</p><p className="font-serif font-bold text-base text-[#1A3626] capitalize truncate">{req.category}</p></div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Batas Akhir</p>
                    <p className={`font-serif font-bold text-base flex items-center gap-1.5 ${diffDays < 3 && !isClosed ? 'text-red-600' : 'text-[#1A3626]'}`}>
                      <Clock className={`w-3.5 h-3.5 ${diffDays < 3 && !isClosed ? 'text-red-500' : 'text-amber-500'}`} /> 
                      {deadlineText}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest mb-1.5">Penawaran Masuk</p>
                    <p className="font-serif font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg inline-block text-base">{req.bids_count || 0}</p>
                  </div>
                </div>

                {req.notes && (
                  <div className="mt-4 mb-4 bg-[#F4EFE6]/50 p-4 rounded-xl border border-[#EAE5D9] text-xs text-[#1A3626]/80 flex-1">
                    <span className="font-bold text-[#1A3626]/50 uppercase tracking-widest text-[10px] flex items-center gap-1.5 mb-1.5">
                      <FileText className="w-3 h-3" /> Catatan Tambahan
                    </span>
                    <p className="line-clamp-2 leading-relaxed">{req.notes}</p>
                  </div>
                )}

                <div className="flex justify-center mt-auto">
                  {isClosed ? (
                    <div className="flex flex-col items-center gap-2 w-full">
                      <span className="flex items-center justify-center gap-1.5 px-4 py-2 bg-gray-50 text-gray-600 border border-gray-200 rounded-full text-[10px] font-bold uppercase tracking-wider w-full">
                        <CheckCircle className="w-3.5 h-3.5 text-gray-400" /> Tawaran Diterima
                      </span>
                      <Link
                        href="/dashboard/pesanan"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full text-xs font-bold shadow transition-all active:scale-95 w-full"
                      >
                        Lihat di Halaman Pesanan →
                      </Link>
                    </div>
                  ) : (
                    <button
                      onClick={() => openEval(req.id)}
                      disabled={(req.bids_count || 0) === 0}
                      className="w-full bg-[#1A3626] text-[#F4EFE6] rounded-full shadow-md hover:-translate-y-0.5 hover:bg-amber-600 transition-all font-bold px-4 py-3 text-sm tracking-wide disabled:opacity-50 disabled:bg-[#1A3626] disabled:transform-none"
                    >
                      Bandingkan {(req.bids_count || 0) > 0 ? req.bids_count : ''} Penawaran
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
          <div className={`${styles.modalBox} !max-w-4xl`}>
            <div className="flex justify-between items-center mb-6 border-b border-[#EAE5D9] pb-6">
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
              <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2 pt-5 pb-4 custom-scrollbar">
                {(() => {
                  const minTotalCost = Math.min(...evalBids.map(b => b.total_cost));
                  return evalBids.map(bid => {
                    const isCheapest = bid.total_cost === minTotalCost;
                    return (
                      <div key={bid.id} className={`relative flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 md:p-6 border-2 rounded-2xl shadow-sm transition-all bg-white overflow-visible ${isCheapest ? 'border-amber-400 shadow-amber-900/5' : 'border-gray-100 hover:border-[var(--green-nature)]'}`}>
                        {isCheapest && (
                          <div className="absolute -top-3 left-4 z-10 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md uppercase tracking-widest border border-white">
                            Termurah
                          </div>
                        )}
                        {/* Bagian Kiri: Info Toko */}
                        <div className="flex-1 mb-4 md:mb-0">
                          <h3 className="font-bold text-gray-900 text-lg md:text-xl font-serif">{bid.store_name}</h3>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <Navigation className="w-4 h-4 text-amber-500" />
                            <span className="text-sm text-gray-500 font-bold bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                              {bid.distance_km ? Number(bid.distance_km).toFixed(1) : '?'} km
                            </span>
                          </div>
                          {bid.notes && (
                            <p className="text-sm text-gray-500 mt-3 italic border-l-2 border-amber-200 pl-3 leading-relaxed">
                              "{bid.notes}"
                            </p>
                          )}
                        </div>
                        
                        {/* Bagian Tengah: Info Harga */}
                        <div className="flex-1 md:text-center mb-5 md:mb-0 border-y md:border-y-0 md:border-x border-gray-100 py-4 md:py-0 md:px-6">
                          <p className="text-sm text-gray-500 font-medium mb-1">Harga Satuan : <span className="font-bold text-gray-800">{formatRupiah(bid.bid_price)}</span></p>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-1 mt-3">Estimasi Total</p>
                          <p className="text-xl md:text-2xl font-black text-orange-600 font-serif tracking-tight whitespace-nowrap">{formatRupiah(bid.total_cost)}</p>
                        </div>
                        
                        {/* Bagian Kanan: Tombol Aksi */}
                        <div className="flex-1 md:text-right md:pl-6 flex flex-col justify-center">
                          <button
                            onClick={() => {
                              setEvalRequestId(null)
                              setAcceptModal({
                                bidId: bid.id,
                                rfqId: evalRequestId!,
                                storeName: bid.store_name,
                                totalCost: bid.total_cost,
                                distanceKm: bid.distance_km || null,
                                deliveryFeePerKm: bid.delivery_fee_per_km ? Number(bid.delivery_fee_per_km) : null,
                              })
                            }}
                            disabled={isAccepting === bid.id}
                            className="w-full bg-[var(--green-nature)] hover:bg-[#11733a] text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-green-900/20 transition-all disabled:opacity-50 flex justify-center items-center gap-2 active:scale-95 text-sm uppercase tracking-wide"
                          >
                            {isAccepting === bid.id ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Terima Penawaran'}
                          </button>
                        </div>
                      </div>
                    )
                  })
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Accept Bid Modal (address collection) ──────────────────────────── */}
      {acceptModal && (
        <AcceptBidModal
          bidId={acceptModal.bidId}
          rfqId={acceptModal.rfqId}
          storeName={acceptModal.storeName}
          totalCost={acceptModal.totalCost}
          distanceKm={acceptModal.distanceKm}
          deliveryFeePerKm={acceptModal.deliveryFeePerKm}
          onConfirm={handleAcceptConfirm}
          onClose={() => setAcceptModal(null)}
          isAccepting={isAccepting}
        />
      )}
    </div>
  )
}

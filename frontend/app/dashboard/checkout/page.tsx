'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon, X, Plus, CheckCircle2, Navigation, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useCheckout } from './useCheckout'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface UserAddress {
  id: string
  user_id: string
  label: string
  full_address: string
  latitude: number
  longitude: number
  is_default: boolean
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  paymentLabel: (active: boolean) =>
    `flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
      active
        ? 'border-emerald-500 bg-emerald-50/50 shadow-md shadow-emerald-500/10'
        : 'border-gray-100 bg-white hover:border-emerald-200 hover:bg-gray-50'
    }`,
  storeBlock: 'glass-card border-0 rounded-2xl p-4 mb-4 shadow-sm',
  storeBlockHeader: 'flex items-center gap-2 font-extrabold text-emerald-900 mb-4 pb-3 border-b border-gray-100',
  deliveryRow: 'mt-4 pt-4 border-t border-dashed border-gray-200 flex justify-between text-sm font-semibold text-gray-600 bg-gray-50/50 -mx-4 -mb-4 p-4 rounded-b-2xl',
  totalSection: 'bg-emerald-50/50 p-5 rounded-2xl mb-6',
  grandTotal: 'text-2xl font-black text-amber-500',
  errorBox: 'mb-4 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 shadow-sm flex items-center gap-2',
  stickyCard: 'glass-panel p-6 sticky top-24 rounded-3xl',
}

// ── Page ──────────────────────────────────────────────────────────────────────

// Dynamic import for MapPicker to avoid SSR issues with leaflet
const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false })

// ── Nominatim reverse geocode ──────────────────────────────────────────────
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

export default function CheckoutPage() {
  const { session } = useAuth()
  const {
    groupedItems, storeDistances,
    address, setAddress,
    paymentMethod, setPaymentMethod,
    deliveryTimeSlots, selectedDeliveryTime, setSelectedDeliveryTime,
    isLoading, isSubmitting, error,
    getDeliveryFee,
    localTotalPrice, totalDeliveryFee, grandTotal,
    handleCheckout, updateDeliveryLocation
  } = useCheckout()

  // ── Modal State ──────────────────────────────────────────────────────────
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

      const { data, error } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', session.user.id)

      if (!error && data && data.length > 0) {
        const addresses = data as UserAddress[]
        setAllAddresses(addresses)
        const def = addresses.find(a => a.is_default) || addresses[0]
        if (def) {
          setSelectedAddress(def)
          updateDeliveryLocation(def.latitude, def.longitude, def.full_address)
        }
      }
    }

    fetchAddresses()
  }, [session?.user?.id])

  // ── Address Modal Handlers ───────────────────────────────────────────────
  const handleSelectAddress = (addr: UserAddress) => {
    setSelectedAddress(addr)
    updateDeliveryLocation(addr.latitude, addr.longitude, addr.full_address)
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
      updateDeliveryLocation(newAddr.latitude, newAddr.longitude, newAddr.full_address)
      setIsAddressModalOpen(false)

      // Reset form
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

  const openModal = () => {
    setAddressModalTab('list')
    setIsAddressModalOpen(true)
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  console.log("Metode saat ini:", paymentMethod)
  console.log("Isi Jam Pengiriman:", deliveryTimeSlots)

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/keranjang" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-6">

          {/* ── Delivery Address Card ────────────────────────────────────── */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl border-0">
            <h2 className="text-xl font-extrabold flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <span className="flex items-center gap-3 text-slate-900">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                Lokasi Pengiriman
              </span>
              <button onClick={openModal} className="text-sm bg-gray-50 px-4 py-2 rounded-lg text-emerald-700 font-bold hover:bg-emerald-50 transition-colors shadow-sm">
                Pilih Alamat Lain
              </button>
            </h2>
            {selectedAddress ? (
              <div className="flex gap-4 items-start bg-gradient-to-r from-emerald-50/50 to-transparent border border-emerald-100 rounded-2xl p-5 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20 text-white mt-1">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg mb-2 tracking-wide uppercase shadow-sm">{selectedAddress.label}</span>
                  <p className="text-sm text-slate-800 leading-relaxed font-semibold">{selectedAddress.full_address}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200">
                <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-4 font-medium">Anda belum memilih alamat tujuan pengiriman</p>
                <button onClick={openModal} className="btn bg-emerald-600 text-white text-sm py-2.5 px-6 rounded-xl shadow-lg hover:bg-emerald-700 font-bold">
                  Pilih Alamat Sekarang
                </button>
              </div>
            )}
            {error && !address.trim() && <p className="text-red-500 text-sm font-bold mt-3 ml-2">Pilih alamat pengiriman terlebih dahulu</p>}
          </div>

          {/* ── Payment Method ─────────────────────────────────────────── */}
          <div className="glass-panel p-6 md:p-8 rounded-3xl border-0">
            <h2 className="text-xl font-extrabold flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 text-slate-900">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-amber-600" />
              </div>
              Metode Pembayaran
            </h2>
            <div className="space-y-4">
              {(['cod', 'va', 'qris'] as const).map((method) => {
                const labels: Record<string, { title: string; sub: string }> = {
                  cod: { title: 'Bayar di Tempat (COD)', sub: 'Bayar tunai kepada penjual saat pesanan tiba.' },
                  va: { title: 'Transfer Bank (Virtual Account)', sub: 'Verifikasi otomatis, pesanan langsung diproses.' },
                  qris: { title: 'QRIS', sub: 'Bayar via e-wallet (GoPay, OVO, Dana) atau Mobile Banking.' },
                }
                return (
                  <div key={method}>
                    <label className={styles.paymentLabel(paymentMethod === method)}>
                      <div className="relative flex items-center justify-center w-6 h-6 shrink-0">
                        <input type="radio" name="payment" value={method} checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)} className="w-5 h-5 text-emerald-600 focus:ring-emerald-500 border-gray-300 cursor-pointer" />
                      </div>
                      <div>
                        <span className="font-extrabold block text-slate-800 text-base">{labels[method].title}</span>
                        <span className="text-sm text-slate-500 font-medium">{labels[method].sub}</span>
                      </div>
                    </label>
                    {method === 'cod' && paymentMethod === 'cod' && (
                      <div className="mt-4 ml-4 lg:ml-10 p-5 border border-emerald-100 rounded-2xl bg-emerald-50/30 shadow-inner">
                        <label className="block text-sm font-extrabold text-emerald-900 mb-3">Pilih Jam Pengiriman <span className="text-red-500">*</span></label>
                        <select 
                          className="w-full bg-white px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm outline-none font-semibold text-slate-700"
                          value={selectedDeliveryTime}
                          onChange={(e) => setSelectedDeliveryTime(e.target.value)}
                        >
                          {deliveryTimeSlots.length === 0 ? (
                            <option value="" disabled>Data jam tidak ditemukan/kosong dari database</option>
                          ) : (
                            <option value="" disabled>-- Pilih Jam Pengiriman --</option>
                          )}
                          {deliveryTimeSlots.map((slot, idx) => (
                            <option key={idx} value={slot}>{slot}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="w-full lg:w-[400px] shrink-0">
          <div className={styles.stickyCard}>
            <h3 className="text-xl font-extrabold mb-6 pb-4 border-b border-gray-100 text-slate-900">Ringkasan Pesanan</h3>
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {Object.entries(groupedItems).map(([storeId, storeData]) => {
                const storeDeliveryFee = getDeliveryFee(storeId)
                return (
                  <div key={storeId} className={styles.storeBlock}>
                    <div className={styles.storeBlockHeader}>
                      <StoreIcon className="w-5 h-5 text-emerald-600 bg-emerald-100 rounded-full p-1" /> {storeData.storeName}
                    </div>
                    <div className="space-y-3">
                      {storeData.items.map((item, index) => (
                        <div key={item.product.id || index} className="flex justify-between text-sm">
                          <div className="flex gap-2">
                            <span className="font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{item.quantity}x</span>
                            <span className="text-slate-800 font-medium truncate max-w-[140px] mt-0.5">{item.product.name}</span>
                          </div>
                          <span className="font-bold text-slate-700 mt-0.5">Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.deliveryRow}>
                      <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-amber-500" /> Ongkir ({storeDistances[storeId]?.toFixed(1) || '?'} km)</span>
                      <span className="font-bold">Rp{storeDeliveryFee.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-gray-100 pt-5 space-y-4 mb-6">
              <div className="flex justify-between text-sm font-semibold text-slate-600">
                <span>Total Harga Barang</span><span className="text-slate-800">Rp{localTotalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-slate-600">
                <span>Total Ongkos Kirim</span><span className="text-slate-800">Rp{totalDeliveryFee.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className={styles.totalSection}>
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-emerald-900">Total Tagihan</span>
                <span className={styles.grandTotal}>Rp{grandTotal.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {error && <div className={styles.errorBox}><AlertCircle className="w-5 h-5 shrink-0" /> {error}</div>}

            <button onClick={handleCheckout} disabled={isSubmitting} className="btn w-full py-4 bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-xl transition-all font-bold text-base flex items-center justify-center gap-2">
              {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Lanjutkan Pembayaran'}
            </button>
          </div>
        </div>
      </div>

      {/* ══ Address Modal ══════════════════════════════════════════════════ */}
      {isAddressModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setIsAddressModalOpen(false) }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b shrink-0">
              <h3 className="text-lg font-bold text-gray-900">Alamat Pengiriman</h3>
              <button
                onClick={() => setIsAddressModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b shrink-0 px-5 pt-2">
              <button
                onClick={() => setAddressModalTab('list')}
                className={`pb-3 px-1 mr-6 text-sm font-semibold border-b-2 transition-colors ${addressModalTab === 'list'
                  ? 'border-[var(--green-nature)] text-[var(--green-nature)]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Pilih Alamat
              </button>
              <button
                onClick={() => setAddressModalTab('add')}
                className={`pb-3 px-1 text-sm font-semibold border-b-2 transition-colors ${addressModalTab === 'add'
                  ? 'border-[var(--green-nature)] text-[var(--green-nature)]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Tambah Alamat Baru
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 p-5">

              {/* ── Tab: Pilih Alamat ─────────────────────────────────── */}
              {addressModalTab === 'list' && (
                <div className="space-y-3">
                  {allAddresses.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <MapPin className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-600 font-semibold mb-1">Belum ada alamat.</p>
                      <p className="text-sm text-gray-400 mb-4">Tambah alamat baru di tab sebelah.</p>
                      <button
                        onClick={() => setAddressModalTab('add')}
                        className="btn btn-primary text-sm"
                      >
                        <Plus className="w-4 h-4" />
                        Tambah Alamat Baru
                      </button>
                    </div>
                  ) : (
                    allAddresses.map((addr) => {
                      const isActive = selectedAddress?.id === addr.id
                      return (
                        <button
                          key={addr.id}
                          onClick={() => handleSelectAddress(addr)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${isActive
                            ? 'border-[var(--green-nature)] bg-[var(--green-mist)]'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-1.5 ${isActive
                                ? 'bg-[var(--green-nature)] text-white'
                                : 'bg-gray-100 text-gray-600'
                              }`}>
                                {addr.label}
                              </span>
                              {addr.is_default && (
                                <span className="ml-2 inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                  Default
                                </span>
                              )}
                              <p className="text-sm text-gray-700 leading-relaxed">{addr.full_address}</p>
                            </div>
                            {isActive && <CheckCircle2 className="w-5 h-5 text-[var(--green-nature)] shrink-0 mt-0.5" />}
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              )}

              {/* ── Tab: Tambah Alamat Baru ───────────────────────────── */}
              {addressModalTab === 'add' && (
                <div className="space-y-4">
                  {/* Label Input */}
                  <div>
                    <label className="input-label">Label Alamat <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      className="input"
                      placeholder="contoh: Rumah, Kantor, Kos"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                    />
                  </div>

                  {/* Get Current Location Button */}
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={isGeoLoading}
                    className="btn w-full flex items-center justify-center gap-2 border border-[var(--green-nature)] text-[var(--green-nature)] hover:bg-[var(--green-mist)] py-2.5 rounded-xl font-semibold text-sm transition-colors"
                  >
                    {isGeoLoading
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Navigation className="w-4 h-4" />
                    }
                    Gunakan Lokasi Saat Ini
                  </button>

                  {/* Map */}
                  <div className="rounded-xl overflow-hidden border-2 border-gray-200">
                    <MapPicker
                      lat={newLat}
                      lng={newLng}
                      onChange={handleMapChange}
                    />
                  </div>

                  <p className="text-xs text-gray-400 -mt-2 text-center">Klik atau seret penanda pada peta untuk menentukan lokasi</p>

                  {/* Full Address (auto-populated) */}
                  <div>
                    <label className="input-label">Alamat Lengkap</label>
                    <textarea
                      className="input min-h-[80px]"
                      placeholder="Alamat akan terisi otomatis setelah memilih lokasi..."
                      value={newFullAddress}
                      onChange={(e) => setNewFullAddress(e.target.value)}
                    />
                  </div>

                  {/* Inline error */}
                  {newAddressError && (
                    <p className="input-error flex items-center gap-1">
                      <span>⚠️</span> {newAddressError}
                    </p>
                  )}

                  {/* Save Button */}
                  <button
                    onClick={handleSaveNewAddress}
                    disabled={isSavingAddress}
                    className="btn btn-primary btn-full"
                  >
                    {isSavingAddress ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Alamat'}
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  )
}

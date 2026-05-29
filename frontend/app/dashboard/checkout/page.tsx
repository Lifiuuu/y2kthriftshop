'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon, X, Plus, CheckCircle2, Navigation } from 'lucide-react'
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
    `flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${
      active
        ? 'border-[var(--green-nature)] bg-[var(--green-mist)]'
        : 'border-gray-200 hover:bg-gray-50'
    }`,
  storeBlock: 'border border-gray-100 rounded-lg p-3 bg-gray-50',
  storeBlockHeader: 'flex items-center gap-2 font-bold text-gray-900 mb-3 border-b border-gray-200 pb-2',
  deliveryRow: 'mt-3 pt-3 border-t border-dashed border-gray-200 flex justify-between text-xs text-gray-600',
  totalSection: 'border-t border-gray-200 pt-4 mb-6',
  grandTotal: 'text-2xl font-bold text-[var(--green-nature)]',
  errorBox: 'mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-200',
  stickyCard: 'card p-6 sticky top-24',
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
          <div className="card p-6">
            <h2 className="text-lg font-bold flex items-center justify-between mb-4 border-b pb-2">
              <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-[var(--green-nature)]" /> Alamat Pengiriman</span>
              <button onClick={openModal} className="text-sm text-[var(--green-nature)] font-semibold hover:underline">Pilih Alamat Lain</button>
            </h2>
            {selectedAddress ? (
              <div className="bg-[var(--green-mist)] border border-[var(--green-nature)] rounded-xl p-4">
                <span className="inline-block px-2 py-0.5 bg-[var(--green-nature)] text-white text-xs font-bold rounded-full mb-2">{selectedAddress.label}</span>
                <p className="text-sm text-gray-800 leading-relaxed font-medium">{selectedAddress.full_address}</p>
              </div>
            ) : (
              <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 text-sm mb-3">Belum ada alamat yang dipilih</p>
                <button onClick={openModal} className="btn btn-primary text-sm py-2 px-4">Pilih Alamat</button>
              </div>
            )}
            {error && !address.trim() && <p className="input-error mt-2">Pilih alamat pengiriman terlebih dahulu</p>}
          </div>

          {/* ── Payment Method ─────────────────────────────────────────── */}
          <div className="card p-6">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <CreditCard className="w-5 h-5 text-[var(--amber-sun)]" /> Metode Pembayaran
            </h2>
            <div className="space-y-3">
              {(['cod', 'va', 'qris'] as const).map((method) => {
                const labels: Record<string, { title: string; sub: string }> = {
                  cod: { title: 'Bayar di Tempat (COD)', sub: 'Bayar tunai kepada penjual saat pesanan tiba.' },
                  va: { title: 'Transfer Bank (Virtual Account)', sub: 'Verifikasi otomatis, pesanan langsung diproses.' },
                  qris: { title: 'QRIS', sub: 'Bayar via e-wallet (GoPay, OVO, Dana) atau Mobile Banking.' },
                }
                return (
                  <div key={method}>
                    <label className={styles.paymentLabel(paymentMethod === method)}>
                      <input type="radio" name="payment" value={method} checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)} className="w-4 h-4 text-[var(--green-nature)]" />
                      <div>
                        <span className="font-bold block text-gray-900">{labels[method].title}</span>
                        <span className="text-sm text-gray-500">{labels[method].sub}</span>
                      </div>
                    </label>
                    {method === 'cod' && paymentMethod === 'cod' && (
                      <div className="mt-3 ml-2 lg:ml-8 p-4 border border-gray-200 rounded-xl bg-gray-50/50">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Pilih Jam Pengiriman <span className="text-red-500">*</span></label>
                        <select 
                          className="input w-full bg-white p-2 border rounded-md"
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
        <div className="w-full lg:w-[380px] shrink-0">
          <div className={styles.stickyCard}>
            <h3 className="text-lg font-bold mb-4 pb-2 border-b">Ringkasan Pesanan</h3>
            <div className="space-y-6 mb-6">
              {Object.entries(groupedItems).map(([storeId, storeData]) => {
                const storeDeliveryFee = getDeliveryFee(storeId)
                return (
                  <div key={storeId} className={styles.storeBlock}>
                    <div className={styles.storeBlockHeader}>
                      <StoreIcon className="w-4 h-4 text-[var(--green-nature)]" /> {storeData.storeName}
                    </div>
                    <div className="space-y-3">
                      {storeData.items.map((item, index) => (
                        <div key={item.product.id || index} className="flex justify-between text-sm">
                          <div className="flex gap-2">
                            <span className="font-semibold text-gray-600">{item.quantity}x</span>
                            <span className="text-gray-900 truncate max-w-[140px]">{item.product.name}</span>
                          </div>
                          <span className="font-semibold text-gray-700">Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.deliveryRow}>
                      <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Ongkir ({storeDistances[storeId]?.toFixed(1) || '?'} km)</span>
                      <span>Rp{storeDeliveryFee.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Barang</span><span>Rp{localTotalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Ongkos Kirim</span><span>Rp{totalDeliveryFee.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className={styles.totalSection}>
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total Tagihan</span>
                <span className={styles.grandTotal}>Rp{grandTotal.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {error && <div className={styles.errorBox}>{error}</div>}

            <button onClick={handleCheckout} disabled={isSubmitting} className="btn btn-primary btn-full py-3">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buat Pesanan Sekarang'}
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

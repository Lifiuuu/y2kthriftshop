'use client'

import dynamic from 'next/dynamic'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon, X, Plus, CheckCircle2, Navigation, AlertCircle, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import { useCheckout } from './useCheckout'

// ── Dynamic imports ───────────────────────────────────────────────────────────

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false })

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

export default function CheckoutPage() {
  const {
    groupedItems, storesCache, storeDistances,
    address, setPaymentMethod, paymentMethod,
    deliveryTimeSlots, selectedDeliveryTime, setSelectedDeliveryTime,
    isLoading, isSubmitting, error,
    getDeliveryFee,
    localTotalPrice, totalDeliveryFee,
    adminFee, serviceFee, platformFeeTotal,
    grandTotal,
    handleCheckout,
    // Address modal
    isAddressModalOpen, setIsAddressModalOpen,
    addressModalTab, setAddressModalTab,
    allAddresses,
    selectedAddress,
    newLabel, setNewLabel,
    newFullAddress, setNewFullAddress,
    newLat, newLng,
    isGeoLoading,
    isSavingAddress,
    newAddressError,
    openModal,
    handleSelectAddress,
    handleMapChange,
    handleGetCurrentLocation,
    handleSaveNewAddress,
  } = useCheckout()

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/keranjang" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      <div className="flex flex-col gap-6">

        {/* ── Delivery Address Card ────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#34d399_10px,#34d399_20px,transparent_20px,transparent_30px,#f87171_30px,#f87171_40px)]"></div>
          <div className="p-6 md:p-8">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-emerald-600">
              <MapPin className="w-5 h-5" />
              Alamat Pengiriman
            </h2>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {selectedAddress ? (
                <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-4 text-slate-800">
                  <span className="font-bold whitespace-nowrap">{selectedAddress.label}</span>
                  <span className="text-slate-600">{selectedAddress.full_address}</span>
                </div>
              ) : (
                <div className="flex-1 text-gray-500 font-medium">Anda belum memilih alamat tujuan pengiriman.</div>
              )}
              
              <button onClick={openModal} className="text-sm font-bold text-emerald-600 hover:text-emerald-700 whitespace-nowrap">
                {selectedAddress ? 'Ubah' : 'Pilih Alamat'}
              </button>
            </div>
            {error && !address.trim() && <p className="text-red-500 text-sm font-bold mt-2">Pilih alamat pengiriman terlebih dahulu</p>}
          </div>
        </div>

        {/* ── Product List ─────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Global Header for Products */}
          <div className="hidden md:flex bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-sm font-bold text-slate-500">
            <div className="flex-1">Produk Dipesan</div>
            <div className="w-32 text-center">Harga Satuan</div>
            <div className="w-24 text-center">Jumlah</div>
            <div className="w-32 text-right pr-4">Subtotal Produk</div>
          </div>

          {Object.entries(groupedItems).map(([storeId, storeData]) => {
            const storeDeliveryFee = getDeliveryFee(storeId);
            const storeItemTotal = storeData.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
            
            return (
              <div key={storeId} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Store Header */}
                <div className="flex items-center gap-2 font-bold text-slate-800 p-4 border-b border-gray-100 bg-slate-50/50">
                  <StoreIcon className="w-5 h-5 text-emerald-600" />
                  <span>{storeData.storeName}</span>
                </div>
                
                {/* Product Rows */}
                <div className="p-4 space-y-4">
                  {storeData.items.map((item, index) => (
                    <div key={item.product.id || index} className="flex flex-col md:flex-row gap-4 items-start md:items-center py-2 border-b border-gray-50 last:border-0">
                      
                      {/* Product Image & Name */}
                      <div className="flex-1 flex gap-4 w-full">
                        <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                          {item.product.image_url ? (
                            <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300"><ImageIcon className="w-6 h-6" /></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">{item.product.name}</h3>
                          <span className="text-xs text-slate-500 mt-1 inline-block">Varian: {item.product.unit}</span>
                        </div>
                      </div>

                      {/* Mobile view overrides (Harga, Jumlah, Subtotal) */}
                      <div className="flex w-full md:w-auto justify-between md:justify-end items-center gap-4 text-sm mt-2 md:mt-0">
                        <div className="w-auto md:w-32 text-left md:text-center text-slate-600">
                          <span className="md:hidden text-xs text-gray-400 block mb-1">Harga Satuan</span>
                          Rp{Number(item.product.price).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                        </div>
                        <div className="w-auto md:w-24 text-left md:text-center text-slate-600">
                          <span className="md:hidden text-xs text-gray-400 block mb-1">Jumlah</span>
                          {Number(item.quantity)}
                        </div>
                        <div className="w-auto md:w-32 text-right font-medium text-slate-800 md:pr-4">
                          <span className="md:hidden text-xs text-gray-400 block mb-1 text-right">Subtotal</span>
                          Rp{Number(item.product.price * item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Time and Store Summary Footer */}
                <div className="bg-emerald-50/30 border-t border-emerald-50">
                  <div className="flex flex-col md:flex-row items-end md:items-center justify-between p-4 md:p-6 border-b border-dashed border-emerald-100 gap-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-800 font-medium whitespace-nowrap">
                      Opsi Pengiriman:
                    </div>
                    
                    <div className="flex-1 w-full md:w-auto md:max-w-md flex flex-col md:flex-row items-end md:items-center gap-4 justify-end">
                      <select
                        className="w-full md:w-64 bg-white px-3 py-2 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-sm outline-none text-sm font-medium text-slate-700 transition-all"
                        value={selectedDeliveryTime}
                        onChange={(e) => setSelectedDeliveryTime(e.target.value)}
                      >
                        {deliveryTimeSlots.length === 0 ? (
                          <option value="" disabled>Jam tidak tersedia</option>
                        ) : (
                          <option value="" disabled>-- Pilih Jam Pengiriman --</option>
                        )}
                        {deliveryTimeSlots.map((slot, idx) => (
                          <option key={idx} value={slot}>{slot}</option>
                        ))}
                      </select>
                      <div className="font-bold text-slate-800 text-sm whitespace-nowrap w-32 text-right pr-4">
                        Rp{Number(storeDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 md:p-6 flex justify-end items-center gap-4 text-sm pr-10">
                    <span className="text-slate-500 font-medium">Total Pesanan ({storeData.items.length} Produk):</span>
                    <span className="text-xl font-bold text-emerald-600">Rp{Number(storeItemTotal + storeDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                  </div>
                </div>

              </div>
            )
          })}
        </div>

        {/* ── Payment Method ─────────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <h2 className="text-base font-bold text-slate-800 w-48 shrink-0">
              Metode Pembayaran
            </h2>
            
            <div className="flex-1">
              <div className="flex flex-wrap gap-3">
                {(['cod', 'va', 'qris'] as const).map((method) => {
                  const labels: Record<string, string> = {
                    cod: 'Bayar di Tempat (COD)',
                    va: 'Transfer Bank (VA)',
                    qris: 'QRIS',
                  }
                  
                  const storeIdsInCart = Object.keys(groupedItems)
                  let isDisabled = false
                  let disableReason = ''
                  
                  if (method === 'va') {
                    isDisabled = !storeIdsInCart.every(id => storesCache[id]?.account_number)
                    if (isDisabled) disableReason = 'Ada toko yang belum mendukung transfer bank'
                  } else if (method === 'qris') {
                    isDisabled = !storeIdsInCart.every(id => storesCache[id])
                    if (isDisabled) disableReason = 'Ada toko yang belum mendukung pembayaran QRIS'
                  }

                  const isActive = paymentMethod === method;
                  return (
                    <div key={method} className="relative group">
                      <button
                        onClick={() => !isDisabled && setPaymentMethod(method)}
                        disabled={isDisabled}
                        className={`px-6 py-2.5 rounded-lg border text-sm font-bold transition-all relative overflow-hidden ${
                          isDisabled
                            ? 'border-gray-200 text-gray-400 bg-gray-50 opacity-60 cursor-not-allowed'
                            : isActive 
                              ? 'border-emerald-600 text-emerald-700 bg-emerald-50' 
                              : 'border-gray-200 text-slate-600 hover:border-emerald-300 hover:bg-gray-50'
                        }`}
                      >
                        {labels[method]}
                        {isActive && !isDisabled && (
                          <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[16px] border-b-[16px] border-l-transparent border-b-emerald-600">
                            <CheckCircle2 className="w-2.5 h-2.5 text-white absolute right-[-14px] bottom-[-15px]" />
                          </div>
                        )}
                      </button>
                      {isDisabled && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max px-3 py-1.5 bg-gray-800 text-white text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                          {disableReason}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              
              {/* Description of payment method */}
              <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-600">
                {paymentMethod === 'cod' && 'Bayar tunai kepada penjual saat pesanan tiba di lokasi Anda.'}
                {paymentMethod === 'va' && 'Verifikasi otomatis, pesanan langsung diproses setelah transfer berhasil.'}
                {paymentMethod === 'qris' && 'Bayar praktis menggunakan e-wallet (GoPay, OVO, Dana) atau Mobile Banking.'}
              </div>
            </div>
          </div>
        </div>

        {/* ── Final Summary & Checkout ───────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {error && <div className="p-4 mx-6 mt-6 bg-red-50 text-red-600 rounded-lg text-sm font-bold border border-red-100 shadow-sm flex items-center gap-2"><AlertCircle className="w-5 h-5 shrink-0" /> {error}</div>}
          
          <div className="p-6 md:p-8 flex flex-col items-end border-b border-gray-100">
            <div className="w-full md:w-80 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Pesanan</span>
                <span>Rp{Number(localTotalPrice).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Pengiriman</span>
                <span>Rp{Number(totalDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Biaya Layanan</span>
                <span>Rp0</span>
              </div>
              <div className="flex justify-between items-end pt-4 mt-2 border-t border-gray-100">
                <span className="font-bold text-slate-700">Total Pembayaran</span>
                <span className="text-2xl font-black text-emerald-600">Rp{Number(grandTotal).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
              {paymentMethod !== 'cod' && (
                <>
                  <div className="flex justify-between text-sm font-semibold text-slate-600">
                    <span className="flex items-center gap-1">Biaya Admin <span className="text-xs text-gray-400">(Xendit)</span></span>
                    <span className="text-slate-800">Rp{adminFee.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-slate-600">
                    <span>Biaya Layanan</span>
                    <span className="text-slate-800">Rp{serviceFee.toLocaleString('id-ID')}</span>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="bg-slate-50/80 p-6 flex justify-end">
            <button 
              onClick={handleCheckout} 
              disabled={isSubmitting} 
              className="px-10 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-md shadow-emerald-600/20 transition-all font-bold text-base flex items-center justify-center gap-2 min-w-[200px]"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Buat Pesanan'}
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

'use client'

import dynamic from 'next/dynamic'
import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon, X, Plus, CheckCircle2, Navigation, AlertCircle, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import { useCheckout } from './useCheckout'

// ── Dynamic imports ───────────────────────────────────────────────────────────

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false })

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
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-amber-600" /></div>
  }

  return (
    <div className="max-w-6xl mx-auto pb-10 font-sans">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/keranjang" className="p-2 -ml-2 rounded-full hover:bg-[#F4EFE6] text-[#1A3626]/60 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Checkout</h1>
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
            {error && !address.trim() && <p className="text-red-500 text-sm font-bold mt-3 bg-red-50 px-3 py-2 rounded-lg inline-block">Pilih alamat pengiriman terlebih dahulu</p>}
          </div>
        </div>

        {/* ── Product List ─────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Global Header for Products */}
          <div className="hidden md:flex bg-white rounded-2xl p-4 shadow-sm border border-[#EAE5D9] text-xs font-bold text-[#1A3626]/50 uppercase tracking-widest">
            <div className="flex-1 pl-2">Komoditas Dipesan</div>
            <div className="w-32 text-center">Estimasi Harga</div>
            <div className="w-24 text-center">Kuantitas</div>
            <div className="w-32 text-right pr-6">Subtotal</div>
          </div>

          {Object.entries(groupedItems).map(([storeId, storeData]) => {
            const storeDeliveryFee = getDeliveryFee(storeId);
            const storeItemTotal = storeData.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
            
            return (
              <div key={storeId} className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] overflow-hidden">
                {/* Store Header */}
                <div className="flex items-center gap-3 font-serif font-bold text-[#1A3626] text-lg p-5 border-b border-[#EAE5D9] bg-[#FAFAF8]">
                  <div className="w-8 h-8 rounded-full bg-[#1A3626] flex items-center justify-center border border-[#2A4A38]">
                    <StoreIcon className="w-4 h-4 text-[#F4EFE6]" />
                  </div>
                  <span>{storeData.storeName}</span>
                </div>
                
                {/* Product Rows */}
                <div className="p-5 space-y-5">
                  {storeData.items.map((item, index) => (
                    <div key={item.product.id || index} className="flex flex-col md:flex-row gap-5 items-start md:items-center pb-5 border-b border-[#EAE5D9]/50 last:border-0 last:pb-0">
                      
                      {/* Product Image & Name */}
                      <div className="flex-1 flex gap-5 w-full">
                        <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#EAE5D9] shrink-0 bg-[#F4EFE6]">
                          {item.product.image_url ? (
                            <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#1A3626]/20 font-serif font-bold text-xs">Img</div>
                          )}
                        </div>
                        <div className="flex-1 py-1">
                          <h3 className="font-serif font-bold text-[#1A3626] text-lg line-clamp-2 leading-snug">{item.product.name}</h3>
                          <span className="text-[10px] text-[#1A3626]/50 uppercase tracking-[0.1em] font-bold mt-1.5 inline-block bg-[#FAFAF8] px-2 py-0.5 rounded-md border border-[#EAE5D9]">Satuan: {item.product.unit}</span>
                        </div>
                      </div>

                      {/* Mobile view overrides */}
                      <div className="flex w-full md:w-auto justify-between md:justify-end items-center gap-5 text-sm mt-3 md:mt-0 bg-[#FAFAF8] md:bg-transparent p-3 md:p-0 rounded-xl md:rounded-none border md:border-none border-[#EAE5D9]">
                        <div className="w-auto md:w-32 text-left md:text-center text-[#1A3626]">
                          <span className="md:hidden text-[10px] text-[#1A3626]/40 uppercase tracking-widest font-bold block mb-1">Harga</span>
                          <span className="font-medium">Rp{Number(item.product.price).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div className="w-auto md:w-24 text-center">
                          <span className="md:hidden text-[10px] text-[#1A3626]/40 uppercase tracking-widest font-bold block mb-1">Jml</span>
                          <span className="font-serif font-bold text-lg text-[#1A3626] bg-white md:bg-transparent px-3 py-1 rounded-lg border md:border-none border-[#EAE5D9]">{Number(item.quantity)}</span>
                        </div>
                        <div className="w-auto md:w-32 text-right md:pr-4">
                          <span className="md:hidden text-[10px] text-[#1A3626]/40 uppercase tracking-widest font-bold block mb-1 text-right">Subtotal</span>
                          <span className="font-serif font-bold text-amber-600 text-lg">Rp{Number(item.product.price * item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Time and Store Summary Footer */}
                <div className="bg-[#F4EFE6]/50 border-t border-[#EAE5D9]">
                  <div className="flex flex-col md:flex-row items-end md:items-center justify-between p-5 md:p-6 border-b border-dashed border-[#EAE5D9] gap-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1A3626]/60 uppercase tracking-widest whitespace-nowrap">
                      Opsi Pengiriman:
                    </div>
                    
                    <div className="flex-1 w-full md:w-auto md:max-w-md flex flex-col md:flex-row items-end md:items-center gap-4 justify-end">
                      <select
                        className="w-full md:w-64 bg-white px-4 py-2.5 border border-[#EAE5D9] rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm outline-none text-sm font-medium text-[#1A3626] transition-all cursor-pointer"
                        value={selectedDeliveryTime}
                        onChange={(e) => setSelectedDeliveryTime(e.target.value)}
                      >
                        {deliveryTimeSlots.length === 0 ? (
                          <option value="" disabled>Jadwal belum tersedia</option>
                        ) : (
                          <option value="" disabled>-- Tentukan Jadwal --</option>
                        )}
                        {deliveryTimeSlots.map((slot, idx) => (
                          <option key={idx} value={slot}>{slot}</option>
                        ))}
                      </select>
                      <div className="font-serif font-bold text-[#1A3626] text-lg whitespace-nowrap w-32 text-right pr-4">
                        Rp{Number(storeDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-5 md:p-6 flex justify-end items-center gap-4 pr-10">
                    <span className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest">Total Tagihan ({storeData.items.length} Komoditas)</span>
                    <span className="text-2xl font-serif font-bold text-amber-600">Rp{Number(storeItemTotal + storeDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                  </div>
                </div>

              </div>
            )
          })}
        </div>

        {/* ── Payment Method ─────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <h2 className="text-lg font-serif font-bold text-[#1A3626] w-48 shrink-0">
              Opsi Pembayaran
            </h2>
            
            <div className="flex-1">
              <div className="flex flex-wrap gap-4">
                {([
                  { id: 'cod' as const, label: 'Tunai di Tempat (COD)' },
                  { id: 'xendit' as const, label: 'Pembayaran Online (Xendit)' },
                ]).map(({ id, label }) => {
                  const storeIdsInCart = Object.keys(groupedItems)
                  let isDisabled = false
                  let disableReason = ''
                  
                  if (id === 'xendit') {
                    isDisabled = !storeIdsInCart.every(sId => storesCache[sId]?.xendit_sub_account_id)
                    if (isDisabled) disableReason = 'Pembayaran online belum didukung oleh produsen ini'
                  }

                  const isActive = paymentMethod === id;

                  return (
                    <div key={id} className="relative group">
                      <button
                        onClick={() => !isDisabled && setPaymentMethod(id)}
                        disabled={isDisabled}
                        className={`px-6 py-3 rounded-xl border-2 text-sm font-bold transition-all relative overflow-hidden ${
                          isDisabled
                            ? 'border-[#EAE5D9] text-[#1A3626]/30 bg-[#FAFAF8] cursor-not-allowed'
                            : isActive 
                              ? 'border-[#1A3626] text-[#1A3626] bg-[#F4EFE6]/50 shadow-sm' 
                              : 'border-[#EAE5D9] text-[#1A3626]/70 hover:border-amber-300 hover:bg-[#FAFAF8]'
                        }`}
                      >
                        {label}
                        {isActive && !isDisabled && (
                          <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[20px] border-b-[20px] border-l-transparent border-b-[#1A3626]">
                            <CheckCircle2 className="w-3 h-3 text-[#F4EFE6] absolute right-[-18px] bottom-[-18px]" />
                          </div>
                        )}
                      </button>
                      {isDisabled && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-max max-w-[200px] text-center px-3 py-2 bg-[#1A3626] text-[#F4EFE6] text-[10px] font-bold uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                          {disableReason}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              
              <div className="mt-6 p-5 bg-[#FAFAF8] rounded-xl border border-[#EAE5D9] text-sm text-[#1A3626]/70 leading-relaxed font-medium">
                {paymentMethod === 'cod' && 'Selesaikan pembayaran secara tunai langsung kepada produsen saat komoditas tiba di lokasi Anda.'}
                {paymentMethod === 'xendit' && (
                  <>
                    Anda akan diarahkan ke halaman pembayaran Xendit. Pilih metode yang tersedia:
                    <span className="font-semibold text-[#1A3626]"> Transfer Bank (VA), QRIS, atau E-Wallet</span> (GoPay, OVO, Dana, dll).
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Final Summary & Checkout ───────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#EAE5D9] overflow-hidden">
          {error && <div className="p-4 mx-6 mt-6 bg-red-50 text-red-700 rounded-xl text-sm font-bold border border-red-200 shadow-sm flex items-center gap-3"><AlertCircle className="w-5 h-5 shrink-0" /> {error}</div>}
          
          <div className="p-6 md:p-8 flex flex-col items-end border-b border-[#EAE5D9]">
            <div className="w-full md:w-96 space-y-3.5 text-sm">
              <div className="flex justify-between text-[#1A3626]/70 font-medium">
                <span>Total Estimasi Komoditas</span>
                <span className="font-serif font-bold text-[#1A3626]">Rp{Number(localTotalPrice).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-[#1A3626]/70 font-medium">
                <span>Total Estimasi Logistik</span>
                <span className="font-serif font-bold text-[#1A3626]">Rp{Number(totalDeliveryFee).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
              
              {adminFee > 0 && (
                <div className="flex justify-between text-[#1A3626]/70 font-medium">
                  <span className="flex items-center gap-1">Biaya Admin <span className="text-[10px] text-[#1A3626]/40 uppercase tracking-widest">(Gateway)</span></span>
                  <span className="font-serif font-bold text-[#1A3626]">Rp{adminFee.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#1A3626]/70 font-medium">
                <span>Biaya Layanan Platform</span>
                <span className="font-serif font-bold text-[#1A3626]">Rp{serviceFee.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-between items-end pt-5 mt-3 border-t border-[#EAE5D9]">
                <span className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] mb-1">Total Pembayaran</span>
                <span className="text-3xl font-serif font-bold text-amber-600 leading-none">Rp{Number(grandTotal).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-[#F4EFE6] p-6 flex justify-end">
            <button 
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="px-12 py-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full shadow-lg transition-all font-bold text-sm tracking-wide flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[240px]"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Selesaikan Transaksi'}
            </button>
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
    </div>
  )
}

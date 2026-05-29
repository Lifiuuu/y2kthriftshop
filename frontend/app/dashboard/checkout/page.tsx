'use client'

import { MapPin, Truck, CreditCard, Loader2, ArrowLeft, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'
import { useCheckout } from './useCheckout'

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


export default function CheckoutPage() {
  const {
    groupedItems, storeDistances,
    address, setAddress,
    paymentMethod, setPaymentMethod,
    isLoading, isSubmitting, error,
    getDeliveryFee,
    localTotalPrice, totalDeliveryFee, grandTotal,
    handleCheckout,
  } = useCheckout()


  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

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
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 border-b pb-2">
              <MapPin className="w-5 h-5 text-[var(--green-nature)]" /> Alamat Pengiriman
            </h2>
            <textarea className="input min-h-[100px]" placeholder="Tuliskan alamat lengkap pengiriman beserta patokan rumah..."
              value={address} onChange={(e) => setAddress(e.target.value)} />
            {error && !address.trim() && <p className="input-error mt-1">Alamat wajib diisi</p>}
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
                  <label key={method} className={styles.paymentLabel(paymentMethod === method)}>
                    <input type="radio" name="payment" value={method} checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)} className="w-4 h-4 text-[var(--green-nature)]" />
                    <div>
                      <span className="font-bold block text-gray-900">{labels[method].title}</span>
                      <span className="text-sm text-gray-500">{labels[method].sub}</span>
                    </div>
                  </label>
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

    </div>
  )
}

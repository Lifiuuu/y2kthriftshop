'use client'

import { Store, Trash2, Plus, Minus, ArrowRight, ShoppingBag, CheckSquare, Square } from 'lucide-react'
import Link from 'next/link'
import { useKeranjang } from './useKeranjang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  emptyState: 'glass-panel rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[50vh]',
  storeHeader: 'p-5 bg-emerald-50/50 flex items-center justify-between rounded-t-3xl',
  storeIcon: 'flex items-center gap-2 text-emerald-800 font-bold',
  itemRow: 'flex gap-4 md:gap-5 p-5 relative transition-colors hover:bg-gray-50/50',
  qtyControl: 'flex items-center gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100',
  qtyBtn: 'p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all active:scale-90',
  stickyBar: 'fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] lg:hidden',
  stickyBarInner: 'max-w-7xl mx-auto flex items-center justify-between p-4',
  summaryCard: 'glass-panel p-6 sticky top-24 rounded-3xl',
  checkoutBtn: 'btn w-full py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm font-bold flex items-center justify-center gap-2 bg-emerald-600 text-white',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CartPage() {
  const {
    items, groupedItems,
    selectedItemIds, selectedItemsDetails,
    totalSelectedPrice, totalSelectedCount,
    updateQuantity, removeItem,
    handleToggleItem, handleToggleStore, handleToggleAll,
    handleCheckout,
  } = useKeranjang()

  if (items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className="text-gray-400 mb-4"><ShoppingBag className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Keranjang Masih Kosong</h3>
        <p className="mt-2 text-gray-500 max-w-sm mb-6">Anda belum memilih produk. Jelajahi hasil bumi segar dari petani di sekitar Anda.</p>
        <Link href="/dashboard" className="btn btn-primary">Mulai Belanja</Link>
      </div>
    )
  }

  return (
    <div className="pb-32 lg:pb-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 hidden lg:block">Keranjang Belanja</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Items */}
        <div className="flex-1 space-y-8">
          {/* Select All (Desktop) */}
          <div className="glass-panel p-4 hidden lg:flex items-center gap-3 rounded-2xl w-fit">
            <button onClick={handleToggleAll} className="text-gray-400 hover:text-emerald-500 transition-colors">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-6 h-6 text-emerald-500" />
                : <Square className="w-6 h-6" />}
            </button>
            <span className="font-bold text-slate-700">Pilih Semua Produk</span>
          </div>

          {Object.entries(groupedItems).map(([storeId, storeData]) => {
            const storeItemIds = storeData.items.map(i => (i.product as any).product_id || i.product.id)
            const isStoreAllSelected = storeItemIds.every(id => selectedItemIds.includes(id))

            return (
              <div key={storeId} className="glass-card rounded-3xl overflow-hidden mb-6 border-0 shadow-sm">
                <div className={styles.storeHeader}>
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleToggleStore(storeId)} className="text-gray-400 hover:text-emerald-500 transition-colors">
                      {isStoreAllSelected ? <CheckSquare className="w-6 h-6 text-emerald-500" /> : <Square className="w-6 h-6" />}
                    </button>
                    <div className={styles.storeIcon}>
                      <div className="w-8 h-8 rounded-full bg-emerald-200/50 flex items-center justify-center">
                        <Store className="w-4 h-4 text-emerald-700" />
                      </div>
                      {storeData.storeName}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col divide-y divide-gray-100/50">
                  {storeData.items.map((item, index) => {
                    const productId = (item.product as any).product_id || item.product.id
                    const isSelected = selectedItemIds.includes(productId)

                    return (
                      <div key={`cart-item-${productId || 'undef'}-${index}`} className={styles.itemRow}>
                        <div className="flex items-center">
                          <button onClick={() => handleToggleItem(productId)} className="text-gray-400 hover:text-emerald-500 transition-colors mt-2 self-start">
                            {isSelected ? <CheckSquare className="w-6 h-6 text-emerald-500" /> : <Square className="w-6 h-6" />}
                          </button>
                        </div>
                        <div className="w-24 h-24 bg-gray-50 rounded-2xl overflow-hidden shrink-0 border border-gray-100">
                          {item.product.image_url
                            ? <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-gray-300">🖼️</div>}
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div className="pr-10">
                            <h3 className="font-bold text-slate-900 text-base md:text-lg leading-tight mb-1">
                              {(item.product as any).product_name || item.product.name}
                            </h3>
                            <p className="text-sm font-semibold text-amber-500">
                              Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price))} <span className="text-gray-400 font-normal">/ {item.product.unit}</span>
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div className={styles.qtyControl}>
                              <button onClick={() => updateQuantity(productId, item.quantity - 1)} className={styles.qtyBtn}>
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="font-bold w-8 text-center text-slate-700">{Number(item.quantity)}</span>
                              <button onClick={() => updateQuantity(productId, item.quantity + 1)} disabled={item.quantity >= item.product.stock} className={`${styles.qtyBtn} disabled:opacity-30 disabled:active:scale-100`}>
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <button onClick={() => removeItem(productId)} className="absolute top-5 right-5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full p-2 transition-colors active:scale-90">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary Sidebar (Desktop) */}
        <div className="hidden lg:block w-96 shrink-0">
          <div className={styles.summaryCard}>
            <h3 className="text-xl font-extrabold mb-6 text-slate-900">Ringkasan Belanja</h3>
            {selectedItemsDetails.length > 0 && (
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-100">
                {selectedItemsDetails.map((item, index) => {
                  const pId = (item.product as any).product_id || item.product.id
                  return (
                    <div key={`summary-${pId || index}`} className="flex justify-between text-sm">
                      <div className="flex gap-3 text-slate-600 font-medium">
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">{Number(item.quantity)}x</span>
                        <span className="truncate max-w-[140px]">{(item.product as any).product_name || item.product.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price) * item.quantity)}</span>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Total Harga ({totalSelectedCount} Barang)</span>
                <span className="font-bold text-slate-900">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</span>
              </div>
            </div>
            <div className="bg-emerald-50/50 p-4 rounded-2xl mb-6">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-emerald-900">Subtotal</span>
                <span className="text-2xl font-black text-amber-500">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className={styles.checkoutBtn}>
              Lanjutkan Pembayaran ({selectedItemIds.length}) <ArrowRight className="w-5 h-5 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyBarInner}>
          <div className="flex items-center gap-2">
            <button onClick={handleToggleAll} className="flex items-center gap-2 text-gray-500 hover:text-emerald-500">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-6 h-6 text-emerald-500" />
                : <Square className="w-6 h-6" />}
              <span className="text-sm font-bold">Pilih Semua</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs font-semibold text-gray-500">Total Pembayaran</div>
              <div className="text-xl font-black text-amber-500 leading-tight">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</div>
            </div>
            <button onClick={handleCheckout} className="bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg font-bold text-sm hover:bg-emerald-700 active:scale-95 transition-all">
              Lanjutkan ({selectedItemIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { Store, Trash2, Plus, Minus, ArrowRight, ShoppingBag, CheckSquare, Square } from 'lucide-react'
import Link from 'next/link'
import { useKeranjang } from './useKeranjang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  emptyState: 'empty-state bg-white rounded-xl border border-gray-200',
  storeHeader: 'p-4 bg-gray-50 border-b flex items-center justify-between',
  storeIcon: 'flex items-center gap-2 text-gray-700 font-semibold',
  itemRow: 'flex gap-3 md:gap-4 py-4 first:pt-0 border-b border-gray-100 last:border-0 last:pb-0 relative',
  qtyControl: 'flex items-center gap-2 bg-gray-50 rounded-lg p-1 border border-gray-200',
  stickyBar: 'fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] lg:hidden',
  stickyBarInner: 'max-w-7xl mx-auto flex items-center justify-between p-3 md:p-4',
  summaryCard: 'card p-6 sticky top-24',
  checkoutBtn: 'btn btn-primary px-6 py-3 rounded-xl shadow-md flex items-center gap-2',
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
        <div className="flex-1 space-y-6">
          {/* Select All (Desktop) */}
          <div className="card p-4 hidden lg:flex items-center gap-3">
            <button onClick={handleToggleAll} className="text-gray-400 hover:text-[var(--green-nature)] transition-colors">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-5 h-5 text-[var(--green-nature)]" />
                : <Square className="w-5 h-5" />}
            </button>
            <span className="font-semibold text-gray-700">Pilih Semua</span>
          </div>

          {Object.entries(groupedItems).map(([storeId, storeData]) => {
            const storeItemIds = storeData.items.map(i => (i.product as any).product_id || i.product.id)
            const isStoreAllSelected = storeItemIds.every(id => selectedItemIds.includes(id))

            return (
              <div key={storeId} className="card overflow-hidden">
                <div className={styles.storeHeader}>
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleToggleStore(storeId)} className="text-gray-400 hover:text-[var(--green-nature)] transition-colors">
                      {isStoreAllSelected ? <CheckSquare className="w-5 h-5 text-[var(--green-nature)]" /> : <Square className="w-5 h-5" />}
                    </button>
                    <div className={styles.storeIcon}>
                      <Store className="w-5 h-5 text-[var(--green-nature)]" />
                      {storeData.storeName}
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {storeData.items.map((item, index) => {
                    const productId = (item.product as any).product_id || item.product.id
                    const isSelected = selectedItemIds.includes(productId)

                    return (
                      <div key={`cart-item-${productId || 'undef'}-${index}`} className={styles.itemRow}>
                        <div className="flex items-center">
                          <button onClick={() => handleToggleItem(productId)} className="text-gray-400 hover:text-[var(--green-nature)] transition-colors">
                            {isSelected ? <CheckSquare className="w-5 h-5 text-[var(--green-nature)]" /> : <Square className="w-5 h-5" />}
                          </button>
                        </div>
                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          {item.product.image_url
                            ? <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-gray-300">🖼️</div>}
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="pr-8">
                            <h3 className="font-bold text-gray-900 text-sm md:text-base leading-tight">
                              {(item.product as any).product_name || item.product.name}
                            </h3>
                            <p className="text-xs md:text-sm text-gray-500 mt-1">
                              Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price))} / {item.product.unit}
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div className={styles.qtyControl}>
                              <button onClick={() => updateQuantity(productId, item.quantity - 1)} className="p-1 text-gray-500 hover:text-[var(--green-nature)]">
                                <Minus className="w-3 h-3 md:w-4 md:h-4" />
                              </button>
                              <span className="font-semibold w-5 text-center text-xs md:text-sm">{item.quantity}</span>
                              <button onClick={() => updateQuantity(productId, item.quantity + 1)} disabled={item.quantity >= item.product.stock} className="p-1 text-gray-500 hover:text-[var(--green-nature)] disabled:opacity-50">
                                <Plus className="w-3 h-3 md:w-4 md:h-4" />
                              </button>
                            </div>
                          </div>
                          <button onClick={() => removeItem(productId)} className="absolute top-4 right-0 text-gray-400 hover:text-red-500 transition-colors p-2 -mt-2 -mr-2">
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
        <div className="hidden lg:block w-80 shrink-0">
          <div className={styles.summaryCard}>
            <h3 className="text-lg font-bold mb-4">Ringkasan Belanja</h3>
            {selectedItemsDetails.length > 0 && (
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-100">
                {selectedItemsDetails.map((item, index) => {
                  const pId = (item.product as any).product_id || item.product.id
                  return (
                    <div key={`summary-${pId || index}`} className="flex justify-between text-sm">
                      <div className="flex gap-2 text-gray-600">
                        <span className="font-semibold">{item.quantity}x</span>
                        <span className="truncate max-w-[120px]">{(item.product as any).product_name || item.product.name}</span>
                      </div>
                      <span className="font-semibold text-gray-700">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price) * item.quantity)}</span>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Total Harga ({totalSelectedCount} Barang)</span>
                <span className="font-semibold text-gray-900">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-bold">Subtotal</span>
                <span className="text-xl font-bold text-[var(--amber-sun)]">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn btn-primary btn-full py-3">
              Checkout ({selectedItemIds.length}) <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyBarInner}>
          <div className="flex items-center gap-2">
            <button onClick={handleToggleAll} className="flex items-center gap-2 text-gray-500 hover:text-[var(--green-nature)]">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-5 h-5 text-[var(--green-nature)]" />
                : <Square className="w-5 h-5" />}
              <span className="text-sm font-medium">Semua</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-gray-500">Total Pembayaran</div>
              <div className="text-lg font-bold text-[var(--amber-sun)] leading-tight">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</div>
            </div>
            <button onClick={handleCheckout} className={styles.checkoutBtn}>
              Checkout ({selectedItemIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

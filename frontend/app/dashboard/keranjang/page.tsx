'use client'

import { Store, Trash2, Plus, Minus, ArrowRight, ShoppingBag, CheckSquare, Square, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useKeranjang } from './useKeranjang'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  emptyState: 'bg-white border border-[#EAE5D9] rounded-[2rem] p-12 text-center flex flex-col items-center justify-center min-h-[50vh] shadow-sm',
  storeHeader: 'p-5 bg-[#F4EFE6] flex items-center justify-between rounded-t-2xl border-b border-[#EAE5D9]',
  storeIcon: 'flex items-center gap-2.5 text-[#1A3626] font-bold font-serif text-lg',
  itemRow: 'flex gap-4 md:gap-5 p-5 relative transition-colors hover:bg-[#FAFAF8]',
  qtyControl: 'flex items-center gap-1 bg-white rounded-full p-1 shadow-sm border border-[#EAE5D9]',
  qtyBtn: 'p-1.5 text-[#1A3626]/50 hover:text-amber-600 hover:bg-[#F4EFE6] rounded-full transition-all active:scale-90',
  stickyBar: 'fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#EAE5D9] shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] lg:hidden',
  stickyBarInner: 'max-w-7xl mx-auto flex items-center justify-between p-4',
  summaryCard: 'bg-white border border-[#EAE5D9] p-7 sticky top-24 rounded-[2rem] shadow-sm',
  checkoutBtn: 'w-full py-4 rounded-full shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm font-bold flex items-center justify-center gap-2 bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600',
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
        <div className="w-24 h-24 bg-[#F4EFE6] rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-amber-600" />
        </div>
        <h3 className="text-2xl font-serif font-bold text-[#1A3626]">Keranjang Masih Kosong</h3>
        <p className="mt-3 text-[#1A3626]/60 max-w-sm mb-8 leading-relaxed text-sm">
          Anda belum memilih komoditas. Mari jelajahi hasil bumi segar langsung dari petani dan peternak di sekitar Anda.
        </p>
        <Link href="/dashboard" className="px-8 py-3.5 bg-[#1A3626] text-[#F4EFE6] rounded-full font-bold text-sm tracking-wide hover:bg-amber-600 transition-all shadow-md hover:shadow-xl">
          Mulai Eksplorasi
        </Link>
      </div>
    )
  }

  return (
    <div className="pb-32 lg:pb-0 font-sans">
      <div className="flex items-center gap-4 mb-8 hidden lg:flex">
        <Link href="/dashboard" className="p-3 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-3xl font-serif font-bold text-[#1A3626]">Keranjang Belanja</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Items */}
        <div className="flex-1 space-y-8">
          {/* Select All (Desktop) */}
          <div className="bg-white border border-[#EAE5D9] p-4 hidden lg:flex items-center gap-3 rounded-2xl w-fit shadow-sm">
            <button onClick={handleToggleAll} className="text-[#1A3626]/30 hover:text-amber-600 transition-colors">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-6 h-6 text-amber-600" />
                : <Square className="w-6 h-6" />}
            </button>
            <span className="font-bold text-[#1A3626] text-sm tracking-wide">Pilih Semua Komoditas</span>
          </div>

          {Object.entries(groupedItems).map(([storeId, storeData]) => {
            const storeItemIds = storeData.items.map(i => (i.product as any).product_id || i.product.id)
            const isStoreAllSelected = storeItemIds.every(id => selectedItemIds.includes(id))

            return (
              <div key={storeId} className="bg-white rounded-2xl overflow-hidden mb-6 border border-[#EAE5D9] shadow-sm">
                <div className={styles.storeHeader}>
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleToggleStore(storeId)} className="text-[#1A3626]/30 hover:text-amber-600 transition-colors">
                      {isStoreAllSelected ? <CheckSquare className="w-6 h-6 text-amber-600" /> : <Square className="w-6 h-6" />}
                    </button>
                    <div className={styles.storeIcon}>
                      <div className="w-8 h-8 rounded-full bg-[#1A3626] flex items-center justify-center border border-[#EAE5D9]">
                        <Store className="w-4 h-4 text-[#F4EFE6]" />
                      </div>
                      {storeData.storeName}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col divide-y divide-[#EAE5D9]/50">
                  {storeData.items.map((item, index) => {
                    const productId = (item.product as any).product_id || item.product.id
                    const isSelected = selectedItemIds.includes(productId)

                    return (
                      <div key={`cart-item-${productId || 'undef'}-${index}`} className={styles.itemRow}>
                        <div className="flex items-center">
                          <button onClick={() => handleToggleItem(productId)} className="text-[#1A3626]/30 hover:text-amber-600 transition-colors mt-2 self-start">
                            {isSelected ? <CheckSquare className="w-6 h-6 text-amber-600" /> : <Square className="w-6 h-6" />}
                          </button>
                        </div>
                        <div className="w-24 h-24 bg-[#F4EFE6] rounded-xl overflow-hidden shrink-0 border border-[#EAE5D9]">
                          {item.product.image_url
                            ? <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-[#1A3626]/20 font-serif font-bold">Img</div>}
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div className="pr-10">
                            <h3 className="font-serif font-bold text-[#1A3626] text-lg md:text-xl leading-tight mb-1 hover:text-amber-700 transition-colors cursor-pointer">
                              <Link href={`/dashboard/product/${productId}`}>
                                {(item.product as any).product_name || item.product.name}
                              </Link>
                            </h3>
                            <p className="text-sm font-serif font-bold text-amber-600">
                              Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price))} <span className="text-[#1A3626]/40 font-sans font-medium text-xs">/ {item.product.unit}</span>
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div className={styles.qtyControl}>
                              <button onClick={() => updateQuantity(productId, item.quantity - 1)} className={styles.qtyBtn}>
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="font-serif font-bold text-lg w-8 text-center text-[#1A3626]">{Number(item.quantity)}</span>
                              <button onClick={() => updateQuantity(productId, item.quantity + 1)} disabled={item.quantity >= item.product.stock} className={`${styles.qtyBtn} disabled:opacity-30 disabled:active:scale-100`}>
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <button onClick={() => removeItem(productId)} className="absolute top-5 right-5 text-[#1A3626]/30 hover:text-red-500 hover:bg-red-50 rounded-full p-2 transition-colors active:scale-90">
                            <Trash2 className="w-5 h-5" />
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
            <h3 className="text-2xl font-serif font-bold mb-6 text-[#1A3626]">Ringkasan</h3>
            {selectedItemsDetails.length > 0 && (
              <div className="space-y-4 mb-6 pb-6 border-b border-[#EAE5D9]">
                {selectedItemsDetails.map((item, index) => {
                  const pId = (item.product as any).product_id || item.product.id
                  return (
                    <div key={`summary-${pId || index}`} className="flex justify-between text-sm">
                      <div className="flex gap-3 text-[#1A3626]/70 font-medium">
                        <span className="text-[#F4EFE6] bg-[#1A3626] font-bold px-2 py-0.5 rounded-md text-xs">{Number(item.quantity)}x</span>
                        <span className="truncate max-w-[140px]">{(item.product as any).product_name || item.product.name}</span>
                      </div>
                      <span className="font-serif font-bold text-[#1A3626]">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(item.product.price) * item.quantity)}</span>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-[#1A3626]/60 font-medium text-sm">
                <span>Total Komoditas</span>
                <span className="font-bold text-[#1A3626]">{totalSelectedCount} Barang</span>
              </div>
            </div>
            <div className="bg-[#F4EFE6] p-5 rounded-2xl mb-6 border border-[#EAE5D9]">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-1">Total Biaya</span>
                <span className="text-2xl font-serif font-bold text-amber-600 leading-none">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className={styles.checkoutBtn}>
              Lanjutkan Pesanan ({selectedItemIds.length}) <ArrowRight className="w-5 h-5 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar (Mobile) */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyBarInner}>
          <div className="flex items-center gap-2">
            <button onClick={handleToggleAll} className="flex items-center gap-2 text-[#1A3626]/50 hover:text-amber-600">
              {selectedItemIds.length === items.length && items.length > 0
                ? <CheckSquare className="w-6 h-6 text-amber-600" />
                : <Square className="w-6 h-6" />}
              <span className="text-xs font-bold tracking-wide text-[#1A3626]">Semua</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold text-[#1A3626]/40 uppercase tracking-widest">Total Bayar</div>
              <div className="text-lg font-serif font-bold text-amber-600 leading-tight">Rp {new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(totalSelectedPrice))}</div>
            </div>
            <button onClick={handleCheckout} className="bg-[#1A3626] text-[#F4EFE6] px-6 py-3 rounded-full shadow-md font-bold text-sm hover:bg-amber-600 active:scale-95 transition-all">
              Checkout ({selectedItemIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

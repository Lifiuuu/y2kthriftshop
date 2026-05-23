'use client'

import { useCart } from '@/contexts/CartContext'
import { Store, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  const { items, storeName, totalPrice, updateQuantity, removeItem, clearCart } = useCart()
  const router = useRouter()

  if (items.length === 0) {
    return (
      <div className="empty-state bg-white rounded-xl border border-gray-200">
        <div className="text-gray-400 mb-4"><ShoppingBag className="w-16 h-16 opacity-50 mx-auto" /></div>
        <h3 className="text-xl font-bold text-gray-900">Keranjang Masih Kosong</h3>
        <p className="mt-2 text-gray-500 max-w-sm mb-6">
          Anda belum memilih produk. Jelajahi hasil bumi segar dari petani di sekitar Anda.
        </p>
        <Link href="/dashboard" className="btn btn-primary">
          Mulai Belanja
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Keranjang Belanja</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Cart Items */}
        <div className="flex-1 space-y-4">
          <div className="card p-4 flex items-center justify-between bg-gray-50 border-b-0 rounded-b-none">
            <div className="flex items-center gap-2 text-gray-700 font-semibold">
              <Store className="w-5 h-5 text-[var(--green-nature)]" />
              {storeName}
            </div>
            <button 
              onClick={clearCart}
              className="text-sm text-red-500 font-medium hover:text-red-600"
            >
              Kosongkan
            </button>
          </div>

          <div className="card !mt-0 rounded-t-none border-t-0 p-4 space-y-4">
            {items.map((item, index) => (
              <div key={item.product.id || index} className="flex gap-4 py-4 first:pt-0 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                  {item.product.image_url ? (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">🖼️</div>
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">{item.product.name}</h3>
                    <p className="text-sm text-gray-500">Rp{item.product.price.toLocaleString('id-ID')} / {item.product.unit}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-200">
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 text-gray-500 hover:text-[var(--green-nature)]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-semibold w-6 text-center text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="p-1 text-gray-500 hover:text-[var(--green-nature)] disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeItem(item.product.id)}
                      className="text-red-400 hover:text-red-600 p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="card p-6 sticky top-24">
            <h3 className="text-lg font-bold mb-4">Ringkasan Belanja</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Total Harga ({items.length} Barang)</span>
                <span className="font-semibold text-gray-900">Rp{totalPrice.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Ongkos Kirim</span>
                <span>Dihitung di checkout</span>
              </div>
            </div>
            
            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-bold">Subtotal</span>
                <span className="text-xl font-bold text-[var(--amber-sun)]">
                  Rp{totalPrice.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <button 
              onClick={() => router.push('/dashboard/checkout')}
              className="btn btn-primary btn-full py-3"
            >
              Lanjut Checkout <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

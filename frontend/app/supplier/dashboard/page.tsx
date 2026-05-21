'use client'

import { useAuth } from '@/contexts/AuthContext'
import { api, Store } from '@/lib/api'
import { useState, useEffect } from 'react'
import { DollarSign, Package, ListOrdered, Bell } from 'lucide-react'

export default function SupplierDashboard() {
  const { profile } = useAuth()
  const [store, setStore] = useState<Store | null>(null)

  useEffect(() => {
    api.stores.my().then(res => setStore(res.store)).catch(() => {})
  }, [])

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard Pemasok</h1>
        <p className="text-gray-500 mt-1">Selamat datang kembali, {profile?.full_name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="stat-card bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 text-green-700 rounded-lg"><DollarSign className="w-6 h-6" /></div>
            <p className="text-sm font-bold text-green-800 uppercase">Saldo Dompet</p>
          </div>
          <h2 className="text-3xl font-black text-green-900">Rp{(store?.wallet_balance || 0).toLocaleString('id-ID')}</h2>
          <p className="text-xs text-green-700 mt-2">Dapat ditarik ke rekening bank</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ListOrdered className="w-6 h-6" /></div>
            <p className="text-sm font-bold text-gray-600 uppercase">Pesanan Aktif</p>
          </div>
          <h2 className="text-3xl font-black text-gray-900">0</h2>
          <p className="text-xs text-gray-500 mt-2">Menunggu diproses & dikirim</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Package className="w-6 h-6" /></div>
            <p className="text-sm font-bold text-gray-600 uppercase">Total Produk</p>
          </div>
          <h2 className="text-3xl font-black text-gray-900">0</h2>
          <p className="text-xs text-gray-500 mt-2">Produk tayang di katalog</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-gray-400" /> Notifikasi Terbaru
          </h3>
          <div className="empty-state py-8">
            <p className="text-gray-500">Belum ada notifikasi.</p>
          </div>
        </div>
        
        <div className="card p-6">
          <h3 className="text-lg font-bold mb-4">Aktivitas Toko</h3>
          {!store?.verified && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
              Toko Anda masih menunggu verifikasi admin. Produk belum tayang di katalog publik.
            </div>
          )}
          {store?.verified && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
              Toko Anda sudah terverifikasi dan aktif!
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

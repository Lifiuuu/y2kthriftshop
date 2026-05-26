'use client'

import { useAuth } from '@/contexts/AuthContext'
import { api, Store } from '@/lib/api'
import { useState, useEffect } from 'react'
import { Package, ListOrdered, Bell, Loader2, Store as StoreIcon } from 'lucide-react'
import Link from 'next/link'

export default function SupplierDashboard() {
  const { profile } = useAuth()
  const [store, setStore] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    api.stores.my().then(res => {
      setStore(res.store)
    }).catch(() => {}).finally(() => setIsLoading(false))
  }, [])

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" /></div>
  }

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center">
        <StoreIcon className="w-20 h-20 text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Toko</h2>
        <p className="text-gray-500 max-w-md mb-8">
          Daftarkan toko Anda untuk mulai berjualan dan mengelola pesanan.
        </p>
        <Link href="/supplier/toko" className="btn btn-primary">
          Daftarkan Toko Sekarang
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard Pemasok</h1>
        <p className="text-gray-500 mt-1">Selamat datang kembali, {profile?.full_name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">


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

'use client'

import { useState, useEffect } from 'react'
import { api, AdminDashboard as AdminDashboardType } from '@/lib/api'
import { Users, Store, CheckCircle, Clock, ShoppingCart, ListOrdered, Loader2 } from 'lucide-react'

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardType | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    api.admin.dashboard()
      .then(res => setData(res))
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
  if (!data) return <p className="text-center text-red-500 py-12">Gagal memuat data dashboard.</p>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-500 mt-1">Ringkasan statistik platform AgriDirect.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        <div className="stat-card bg-white border-l-4 border-blue-500">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500 uppercase">Total Pengguna</p>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900">{data.total_customers + data.total_suppliers}</h2>
          <p className="text-xs text-gray-500 mt-2">{data.total_customers} Konsumen • {data.total_suppliers} Pemasok</p>
        </div>

        <div className="stat-card bg-white border-l-4 border-green-500">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500 uppercase">Toko Terverifikasi</p>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900">{data.verified_suppliers}</h2>
          <p className="text-xs text-gray-500 mt-2">Dari total {data.total_suppliers} toko</p>
        </div>

        <div className="stat-card bg-white border-l-4 border-amber-500">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500 uppercase">Antrean Verifikasi</p>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900">{data.pending_verification}</h2>
          <p className="text-xs text-amber-600 mt-2">Butuh tindakan admin</p>
        </div>

        <div className="stat-card bg-white border-l-4 border-purple-500">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500 uppercase">Lelang Aktif</p>
            <ListOrdered className="w-5 h-5 text-purple-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900">{data.rfqs_open}</h2>
          <p className="text-xs text-gray-500 mt-2">{data.rfqs_closed} lelang telah selesai</p>
        </div>

      </div>

      <div className="card p-6 bg-white max-w-2xl">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-blue-500" /> Status Pesanan (Spot Market)
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-semibold text-gray-700">Menunggu (Pending)</span>
            <span className="font-bold text-lg">{data.orders_by_status['pending'] || 0}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-semibold text-gray-700">Diproses Pemasok</span>
            <span className="font-bold text-lg">{data.orders_by_status['processing'] || 0}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-semibold text-gray-700">Dalam Pengiriman</span>
            <span className="font-bold text-lg">{data.orders_by_status['shipped'] || 0}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg text-green-800">
            <span className="font-semibold">Selesai (Completed)</span>
            <span className="font-bold text-lg">{data.orders_by_status['completed'] || 0}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

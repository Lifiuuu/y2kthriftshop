'use client'

import { useState, useEffect } from 'react'
import { api, Store } from '@/lib/api'
import { CheckCircle2, XCircle, Store as StoreIcon, Loader2 } from 'lucide-react'

export default function AdminVerificationPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState<string | null>(null)

  useEffect(() => {
    loadStores()
  }, [])

  const loadStores = async () => {
    setIsLoading(true)
    try {
      const res = await api.admin.pendingStores()
      setStores(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerify = async (id: string) => {
    setIsProcessing(id)
    try {
      await api.admin.verifyStore(id)
      setStores(stores.filter(s => s.id !== id))
    } catch (err) {
      alert('Gagal memverifikasi toko.')
    } finally {
      setIsProcessing(null)
    }
  }

  const handleReject = async (id: string) => {
    const reason = prompt('Masukkan alasan penolakan:')
    if (!reason) return

    setIsProcessing(id)
    try {
      await api.admin.rejectStore(id, reason)
      setStores(stores.filter(s => s.id !== id))
    } catch (err) {
      alert('Gagal menolak toko.')
    } finally {
      setIsProcessing(null)
    }
  }

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Verifikasi Toko Pemasok</h1>
        <p className="text-gray-500 mt-1">Daftar toko baru yang menunggu persetujuan admin.</p>
      </div>

      {stores.length === 0 ? (
        <div className="empty-state card bg-white">
          <div className="empty-state-icon"><StoreIcon className="w-16 h-16 opacity-50 mx-auto" /></div>
          <h3 className="text-lg font-bold">Tidak ada antrean verifikasi</h3>
          <p className="mt-2 text-gray-500">Semua toko pemasok telah diverifikasi.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {stores.map(store => (
            <div key={store.id} className="card p-6 bg-white">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold">{store.store_name}</h3>
                    <span className="badge badge-amber">Menunggu</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <p><strong>Alamat:</strong> {store.address}</p>
                    <p><strong>Lokasi Pin:</strong> {store.location_lat}, {store.location_long}</p>
                    <p><strong>Deskripsi:</strong> {store.description || '-'}</p>
                  </div>
                </div>

                <div className="w-full md:w-auto flex flex-col gap-2 shrink-0">
                  <button 
                    onClick={() => handleVerify(store.id)}
                    disabled={isProcessing === store.id}
                    className="btn bg-blue-600 hover:bg-blue-700 text-white shadow-md border-none"
                  >
                    {isProcessing === store.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Verifikasi</>}
                  </button>
                  <button 
                    onClick={() => handleReject(store.id)}
                    disabled={isProcessing === store.id}
                    className="btn btn-outline text-red-500 border-red-500 hover:bg-red-50"
                  >
                    <XCircle className="w-5 h-5" /> Tolak
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

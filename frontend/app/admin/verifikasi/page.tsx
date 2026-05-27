'use client'

import { CheckCircle2, XCircle, Store as StoreIcon, Loader2 } from 'lucide-react'
import { useAdminVerifikasi } from './useAdminVerifikasi'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  storeCard: 'card p-6 bg-white',
  storeCardInner: 'flex flex-col md:flex-row justify-between gap-4',
  actionGroup: 'w-full md:w-auto flex flex-col gap-2 shrink-0',
  verifyBtn: 'btn bg-blue-600 hover:bg-blue-700 text-white shadow-md border-none',
  rejectBtn: 'btn btn-outline text-red-500 border-red-500 hover:bg-red-50',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminVerificationPage() {
  const { stores, isLoading, isProcessing, handleVerify, handleReject } = useAdminVerifikasi()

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
            <div key={store.id} className={styles.storeCard}>
              <div className={styles.storeCardInner}>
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
                <div className={styles.actionGroup}>
                  <button onClick={() => handleVerify(store.id)} disabled={isProcessing === store.id} className={styles.verifyBtn}>
                    {isProcessing === store.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Verifikasi</>}
                  </button>
                  <button onClick={() => handleReject(store.id)} disabled={isProcessing === store.id} className={styles.rejectBtn}>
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

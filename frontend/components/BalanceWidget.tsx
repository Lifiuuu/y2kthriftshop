'use client'

import { useState, useEffect } from 'react'
import { api, BalanceResponse, StorePenalty } from '@/lib/api'
import { DollarSign, Lock, AlertTriangle, RefreshCw, TrendingDown } from 'lucide-react'

function formatRupiah(amount: number | string): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount
  return 'Rp ' + (isNaN(n) ? '0' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(n))
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function BalanceWidget() {
  const [balance, setBalance] = useState<BalanceResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBalance()
  }, [])

  const fetchBalance = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await api.supplier.balance()
      setBalance(data)
    } catch (err: any) {
      setError(err.message || 'Gagal memuat saldo keuangan')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-40 mb-6"></div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="h-24 bg-gray-100 rounded-xl"></div>
          <div className="h-24 bg-gray-100 rounded-xl"></div>
        </div>
        <div className="h-32 bg-gray-100 rounded-xl"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
        <p className="text-red-600 text-sm mb-3">{error}</p>
        <button onClick={fetchBalance} className="text-sm text-blue-600 hover:underline flex items-center gap-1">
          <RefreshCw className="w-4 h-4" />Coba Lagi
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-900">Saldo Keuangan</h2>
        <button onClick={fetchBalance} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Escrow Balance */}
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <Lock className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-sm font-semibold text-amber-700">Saldo Tertahan</span>
          </div>
          <p className="text-2xl font-extrabold text-amber-900">{formatRupiah(balance?.escrow_balance ?? 0)}</p>
          <p className="text-xs text-amber-600 mt-1">Dana dari pesanan yang belum dikonfirmasi terima</p>
        </div>

        {/* Active Balance */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-sm font-semibold text-emerald-700">Saldo Aktif</span>
          </div>
          <p className="text-2xl font-extrabold text-emerald-900">{formatRupiah(balance?.active_balance ?? 0)}</p>
          <p className="text-xs text-emerald-600 mt-1">Dana siap dicairkan</p>
        </div>
      </div>

      {/* Penalty History */}
      <div>
        <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-red-500" />
          Riwayat Denda
        </h3>
        {balance?.penalties && balance.penalties.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Tanggal</th>
                  <th className="text-left p-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Alasan</th>
                  <th className="text-right p-3 text-xs font-bold text-gray-500 uppercase tracking-wide">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {balance.penalties.map((p: StorePenalty) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="p-3 text-gray-600 whitespace-nowrap">{formatDate(p.created_at || '')}</td>
                    <td className="p-3 text-gray-700">{p.reason}</td>
                    <td className="p-3 text-right font-semibold text-red-600">- {formatRupiah(p.penalty_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-400">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Belum ada riwayat denda</p>
          </div>
        )}
      </div>
    </div>
  )
}

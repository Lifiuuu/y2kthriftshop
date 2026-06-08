'use client'

import { useState, useEffect } from 'react'
import { api, BalanceResponse, StorePenalty } from '@/lib/api'
import { DollarSign, Lock, AlertTriangle, RefreshCw, TrendingDown, ArrowUpRight } from 'lucide-react'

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

  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState<string>('')
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [withdrawError, setWithdrawError] = useState<string | null>(null)
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null)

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

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    setWithdrawError(null)
    setWithdrawSuccess(null)
    
    const amount = parseInt(withdrawAmount.replace(/\D/g, ''), 10)
    if (isNaN(amount) || amount < 10000) {
      setWithdrawError('Minimal penarikan adalah Rp 10.000')
      return
    }

    if (amount > (balance?.active_balance || 0)) {
      setWithdrawError('Saldo tidak mencukupi')
      return
    }

    setIsWithdrawing(true)
    try {
      const res = await api.supplier.withdraw(amount)
      setWithdrawSuccess(res.message)
      setBalance((prev) => prev ? { ...prev, active_balance: res.active_balance } : prev)
      setTimeout(() => {
        setShowWithdrawModal(false)
        setWithdrawAmount('')
        setWithdrawSuccess(null)
      }, 2000)
    } catch (err: any) {
      setWithdrawError(err.message || 'Gagal memproses penarikan saldo')
    } finally {
      setIsWithdrawing(false)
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
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-sm font-semibold text-emerald-700">Saldo Aktif</span>
              </div>
            </div>
            <p className="text-2xl font-extrabold text-emerald-900">{formatRupiah(balance?.active_balance ?? 0)}</p>
            <p className="text-xs text-emerald-600 mt-1 mb-3">Dana siap dicairkan</p>
          </div>
          
          <button 
            onClick={() => setShowWithdrawModal(true)}
            disabled={(balance?.active_balance ?? 0) < 10000}
            className="w-full mt-2 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-bold rounded-lg shadow transition-colors flex items-center justify-center gap-2"
          >
            <ArrowUpRight className="w-4 h-4" /> Tarik Saldo
          </button>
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

      {/* Modal Tarik Saldo */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900">Tarik Saldo</h3>
              <button onClick={() => setShowWithdrawModal(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
            </div>
            
            <form onSubmit={handleWithdraw} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nominal Penarikan</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 font-medium">Rp</span>
                  </div>
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Minimal 10.000"
                    value={withdrawAmount}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '')
                      setWithdrawAmount(val ? new Intl.NumberFormat('id-ID').format(parseInt(val)) : '')
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Saldo Aktif Anda: <span className="font-bold text-emerald-600">{formatRupiah(balance?.active_balance ?? 0)}</span></p>
              </div>

              {withdrawError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm">
                  {withdrawError}
                </div>
              )}

              {withdrawSuccess && (
                <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg text-sm">
                  {withdrawSuccess}
                </div>
              )}

              <div className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 mb-6">
                <strong>Penting:</strong> Penarikan saldo maksimal 1 kali dalam sehari. Dana akan dikirim ke rekening bank utama toko Anda.
              </div>

              <button
                type="submit"
                disabled={isWithdrawing || !withdrawAmount}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isWithdrawing ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Memproses...</>
                ) : (
                  'Konfirmasi Penarikan'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { Wallet, ArrowRightLeft, Building, Loader2, AlertCircle, ArrowUpRight, DollarSign, CheckCircle2 } from 'lucide-react'
import { api } from '@/lib/api'

export default function AdminFinanceWidget() {
  const [balance, setBalance] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [withdrawError, setWithdrawError] = useState<string | null>(null)
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [bankCode, setBankCode] = useState('BCA')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountOwner, setAccountOwner] = useState('')

  const fetchBalance = async () => {
    try {
      setIsLoading(true)
      const res = await api.admin.finance()
      setBalance(res.xendit_balance)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Gagal memuat saldo')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBalance()
  }, [])

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    setWithdrawError(null)
    setWithdrawSuccess(null)

    const wAmount = parseInt(amount)

    if (wAmount < 10000) {
      setWithdrawError('Minimal penarikan adalah Rp 10.000')
      return
    }

    if (!accountNumber || !accountOwner) {
      setWithdrawError('Silakan isi nomor rekening dan nama pemilik.')
      return
    }

    if (balance === null || wAmount > balance) {
      setWithdrawError('Nominal penarikan melebihi saldo aktif Anda.')
      return
    }

    try {
      setIsWithdrawing(true)
      await api.admin.withdraw({ amount: wAmount, bank_code: bankCode, account_number: accountNumber, account_owner: accountOwner })
      
      setAmount('')
      setAccountNumber('')
      setAccountOwner('')
      fetchBalance()

      setWithdrawSuccess('Permintaan penarikan dana berhasil dikirim ke Xendit.')
      setTimeout(() => {
        setIsModalOpen(false)
        setWithdrawSuccess(null)
      }, 3000)
    } catch (err: any) {
      setWithdrawError(err.message || 'Terjadi kesalahan sistem')
    } finally {
      setIsWithdrawing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex justify-center items-center h-48">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex flex-col items-center justify-center h-48 text-center">
        <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
        <p className="text-slate-600 font-medium">{error}</p>
        <button onClick={fetchBalance} className="mt-4 text-sm font-bold text-emerald-600 hover:text-emerald-700">Coba Lagi</button>
      </div>
    )
  }

  return (
    <>
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 group-hover:bg-emerald-500/30 transition-colors duration-700" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 group-hover:bg-blue-500/30 transition-colors duration-700" />
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 shadow-inner">
              <DollarSign className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <p className="text-slate-400 font-medium text-sm mb-1 uppercase tracking-wider flex items-center gap-2">
                Saldo Master Account (Xendit)
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </p>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight flex items-baseline gap-2">
                Rp {new Intl.NumberFormat('id-ID').format(balance || 0)}
              </h2>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto shrink-0">
            <button 
              onClick={() => setIsModalOpen(true)}
              disabled={balance === null || balance < 10000}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:-translate-y-0 disabled:hover:shadow-none"
            >
              <ArrowUpRight className="w-5 h-5" />
              Tarik Saldo
            </button>
          </div>
        </div>
      </div>

      {/* Withdrawal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !isWithdrawing && setIsModalOpen(false)}></div>
          
          <div className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-800">Tarik Saldo Platform</h3>
                <p className="text-sm text-slate-500 font-medium mt-1">Cairkan ke rekening perusahaan</p>
              </div>
              <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                <Building className="w-6 h-6" />
              </div>
            </div>

            <form onSubmit={handleWithdraw} className="p-8">
              <div className="mb-6 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-center gap-4">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-blue-600/80 font-medium mb-0.5">Saldo Tersedia</p>
                  <p className="text-lg font-black text-blue-700">Rp {new Intl.NumberFormat('id-ID').format(balance || 0)}</p>
                </div>
              </div>

              <div className="space-y-5">
                {withdrawError && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-start gap-3 border border-red-100 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium">{withdrawError}</p>
                  </div>
                )}
                {withdrawSuccess && (
                  <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl flex items-start gap-3 border border-emerald-100 animate-in fade-in slide-in-from-top-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium">{withdrawSuccess}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nominal Penarikan</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">Rp</span>
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Min. 10000"
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-bold text-slate-800"
                      required
                      min="10000"
                      max={balance || 0}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Bank Tujuan</label>
                  <select 
                    value={bankCode}
                    onChange={(e) => setBankCode(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-bold text-slate-800 appearance-none"
                    required
                  >
                    <option value="BCA">BCA</option>
                    <option value="MANDIRI">Mandiri</option>
                    <option value="BNI">BNI</option>
                    <option value="BRI">BRI</option>
                    <option value="BSI">BSI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nomor Rekening</label>
                  <input 
                    type="text" 
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Contoh: 1234567890"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-bold text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nama Pemilik Rekening</label>
                  <input 
                    type="text" 
                    value={accountOwner}
                    onChange={(e) => setAccountOwner(e.target.value)}
                    placeholder="Contoh: PT AgriDirect Nusantara"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-bold text-slate-800 uppercase"
                    required
                  />
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  disabled={isWithdrawing}
                  className="flex-1 px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={isWithdrawing || !amount || !accountNumber || !accountOwner}
                  className="flex-[2] px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                >
                  {isWithdrawing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                  ) : (
                    <><ArrowRightLeft className="w-5 h-5" /> Cairkan Sekarang</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

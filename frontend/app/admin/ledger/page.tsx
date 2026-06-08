'use client'

import { Loader2, TrendingUp, Filter, CalendarDays, Wallet, BadgeDollarSign } from 'lucide-react'
import { useAdminLedger } from './useAdminLedger'
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area } from 'recharts'

import AdminFinanceWidget from '@/components/AdminFinanceWidget'

export default function AdminLedgerPage() {
  const { granularity, setGranularity, data, isLoading, error } = useAdminLedger()

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `Rp${(value / 1000000).toFixed(1)}Jt`
    if (value >= 1000) return `Rp${(value / 1000).toFixed(0)}k`
    return `Rp${value}`
  }

  return (
    <div>
      {/* Admin Finance Widget */}
      <div className="mb-8">
        <AdminFinanceWidget />
      </div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Laporan Transaksi</h1>
          <p className="text-slate-500 mt-2">Pantau volume transaksi dan GMV (Gross Merchandise Value) platform.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm shrink-0">
          <Filter className="w-4 h-4 text-slate-400 ml-3" />
          <select 
            value={granularity} 
            onChange={(e) => setGranularity(e.target.value as any)}
            className="bg-transparent border-none text-sm font-bold text-slate-700 py-2 pr-8 focus:ring-0 cursor-pointer outline-none"
          >
            <option value="daily">Harian (30 Hari Terakhir)</option>
            <option value="weekly">Mingguan (12 Minggu Terakhir)</option>
            <option value="monthly">Bulanan (12 Bulan Terakhir)</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-emerald-600" /></div>
      ) : error ? (
        <div className="text-center text-red-500 py-12 bg-red-50 rounded-3xl">{error}</div>
      ) : data ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* GMV Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-8 rounded-3xl text-white shadow-lg shadow-emerald-600/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><Wallet className="w-6 h-6" /></div>
                <span className="font-bold text-emerald-50 uppercase tracking-widest text-sm">Total GMV</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black relative z-10 tracking-tight truncate">Rp{data.summary.total_revenue.toLocaleString('id-ID')}</h2>
            </div>

            {/* Platform Revenue Card */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-8 rounded-3xl text-white shadow-lg shadow-indigo-600/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"><BadgeDollarSign className="w-6 h-6" /></div>
                <span className="font-bold text-indigo-50 uppercase tracking-widest text-sm">Biaya Layanan (Net)</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black relative z-10 tracking-tight truncate">Rp{data.summary.platform_revenue.toLocaleString('id-ID')}</h2>
            </div>

            {/* Total Orders Card */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 transition-opacity group-hover:opacity-100 opacity-0" />
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><TrendingUp className="w-6 h-6" /></div>
                <span className="font-bold text-slate-500 uppercase tracking-widest text-sm">Total Pesanan Sukses</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black text-slate-800 relative z-10 tracking-tight truncate">{data.summary.total_orders.toLocaleString('id-ID')}</h2>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" /> Tren GMV ({granularity === 'daily' ? 'Harian' : granularity === 'weekly' ? 'Mingguan' : 'Bulanan'})
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.rows} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorGMV" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={formatCurrency} width={80} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}
                    formatter={(value: any) => [`Rp${value.toLocaleString('id-ID')}`, 'GMV']}
                  />
                  <Area type="monotone" dataKey="total_revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorGMV)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-indigo-600" /> Rincian Transaksi
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Periode</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Jumlah Pesanan</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Biaya Layanan (Rp)</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total GMV (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">{row.period}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-600">{row.total_orders.toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-right font-bold text-indigo-600">Rp{row.platform_revenue.toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4 text-right font-black text-emerald-600">Rp{row.total_revenue.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                  {data.rows.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-slate-500">Tidak ada data transaksi.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}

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
    <div className="font-sans">
      {/* Admin Finance Widget */}
      <div className="mb-10">
        <AdminFinanceWidget />
      </div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Laporan Transaksi</h1>
          <p className="text-[#1A3626]/60 font-medium text-lg">Pantau volume transaksi dan GMV (Gross Merchandise Value) platform.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-[#FAFAF8] p-2 rounded-[1rem] border border-[#EAE5D9] shadow-sm shrink-0">
          <Filter className="w-5 h-5 text-amber-600 ml-3" />
          <select 
            value={granularity} 
            onChange={(e) => setGranularity(e.target.value as any)}
            className="bg-transparent border-none text-sm font-bold text-[#1A3626] py-2 pr-8 focus:ring-0 cursor-pointer outline-none"
          >
            <option value="daily">Harian (30 Hari Terakhir)</option>
            <option value="weekly">Mingguan (12 Minggu Terakhir)</option>
            <option value="monthly">Bulanan (12 Bulan Terakhir)</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24"><Loader2 className="w-10 h-10 animate-spin text-amber-600" /></div>
      ) : error ? (
        <div className="text-center text-red-500 py-12 bg-red-50 rounded-[2rem] font-medium border border-red-100">{error}</div>
      ) : data ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            {/* GMV Card */}
            <div className="bg-[#1A3626] p-10 rounded-[2rem] text-[#F4EFE6] shadow-md relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#2A4A38] rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 transition-all group-hover:bg-amber-600/20" />
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="p-4 bg-[#F4EFE6]/10 rounded-2xl backdrop-blur-sm border border-[#F4EFE6]/10"><Wallet className="w-6 h-6 text-amber-500" /></div>
                <span className="font-bold text-[#F4EFE6]/70 uppercase tracking-[0.2em] text-[10px]">Total GMV</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-serif font-bold relative z-10 tracking-tight text-amber-500 truncate">Rp{data.summary.total_revenue.toLocaleString('id-ID')}</h2>
            </div>

            {/* Platform Revenue Card */}
            <div className="bg-[#FAFAF8] p-10 rounded-[2rem] border border-[#EAE5D9] shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#EAE5D9]/50 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 transition-all group-hover:bg-amber-600/10" />
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="p-4 bg-white border border-[#EAE5D9] text-[#1A3626] rounded-2xl shadow-sm"><BadgeDollarSign className="w-6 h-6" /></div>
                <span className="font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-[10px]">Biaya Layanan (Net)</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-serif font-bold text-[#1A3626] relative z-10 tracking-tight truncate">Rp{data.summary.platform_revenue.toLocaleString('id-ID')}</h2>
            </div>

            {/* Total Orders Card */}
            <div className="bg-[#FAFAF8] p-10 rounded-[2rem] border border-[#EAE5D9] shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#EAE5D9]/50 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 transition-all group-hover:bg-amber-600/10" />
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="p-4 bg-white border border-[#EAE5D9] text-amber-600 rounded-2xl shadow-sm"><TrendingUp className="w-6 h-6" /></div>
                <span className="font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-[10px]">Total Pesanan Sukses</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-serif font-bold text-[#1A3626] relative z-10 tracking-tight truncate">{data.summary.total_orders.toLocaleString('id-ID')}</h2>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white p-8 rounded-[2rem] border border-[#EAE5D9] shadow-sm mb-10">
            <h3 className="text-xl font-serif font-bold text-[#1A3626] mb-8 flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-amber-600" /> Tren GMV ({granularity === 'daily' ? 'Harian' : granularity === 'weekly' ? 'Mingguan' : 'Bulanan'})
            </h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.rows} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorGMV" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAE5D9" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#1A3626', opacity: 0.5 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#1A3626', opacity: 0.5 }} tickFormatter={formatCurrency} width={80} />
                  <Tooltip 
                    cursor={{ fill: '#F4EFE6', opacity: 0.5 }}
                    contentStyle={{ borderRadius: '16px', border: '1px solid #EAE5D9', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', backgroundColor: '#FAFAF8' }}
                    itemStyle={{ color: '#1A3626', fontWeight: 'bold' }}
                    labelStyle={{ color: '#1A3626', opacity: 0.7, marginBottom: '4px' }}
                    formatter={(value: any) => [`Rp${value.toLocaleString('id-ID')}`, 'GMV']}
                  />
                  <Area type="monotone" dataKey="total_revenue" stroke="#D97706" strokeWidth={3} fillOpacity={1} fill="url(#colorGMV)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden">
            <div className="p-8 border-b border-[#EAE5D9]">
              <h3 className="text-xl font-serif font-bold text-[#1A3626] flex items-center gap-3">
                <CalendarDays className="w-6 h-6 text-amber-600" /> Rincian Transaksi
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFAF8] border-b border-[#EAE5D9]">
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em]">Periode</th>
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-right">Jumlah Pesanan</th>
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-right">Biaya Layanan (Rp)</th>
                    <th className="px-8 py-5 text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-[0.2em] text-right">Total GMV (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5D9]">
                  {data.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F4EFE6]/30 transition-colors group">
                      <td className="px-8 py-6 font-mono font-bold text-[#1A3626]/70">{row.period}</td>
                      <td className="px-8 py-6 text-right font-bold text-[#1A3626]">{row.total_orders.toLocaleString('id-ID')}</td>
                      <td className="px-8 py-6 text-right font-bold text-[#1A3626]">Rp{row.platform_revenue.toLocaleString('id-ID')}</td>
                      <td className="px-8 py-6 text-right font-bold text-amber-600 text-lg">Rp{row.total_revenue.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                  {data.rows.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-8 py-10 text-center font-medium text-[#1A3626]/50">Tidak ada data transaksi.</td>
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

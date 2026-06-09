'use client'

import { formatPaymentMethod, getProductSubtotal, getSupplierGrossIncome } from '@/lib/orderPricing'
import { useSupplierRekap } from './useSupplierRekap'
import { FileSpreadsheet, Download, Search, Calendar, ArrowLeft, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import * as XLSX from 'xlsx'
import Link from 'next/link'

export default function SupplierRekapPage() {
  const {
    data,
    loading,
    error,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    status,
    setStatus,
    paymentMethod,
    setPaymentMethod,
    fetchRecap
  } = useSupplierRekap()

  const exportToExcel = () => {
    if (!data || data.orders.length === 0) return

    // Create Report Header
    const reportHeader = [
      ['REKAPITULASI DISTRIBUSI KOMODITAS'],
      [`Periode: ${format(new Date(startDate), 'dd MMMM yyyy', { locale: id })} - ${format(new Date(endDate), 'dd MMMM yyyy', { locale: id })}`],
      [], // Spasi
      ['Tanggal', 'ID Logistik', 'Jenis Penjualan', 'Pihak Penerima', 'Metode Pembayaran', 'Status Transaksi', 'Sirkulasi Nilai (Rp)', 'Biaya Logistik (Rp)', 'Total (Rp)']
    ]

    // Create Data Rows
    const dataRows = data.orders.map((order: any) => {
      const itemSubtotal = getProductSubtotal(order)
      const ongkir = Number(order.delivery_fee) || 0
      const total = getSupplierGrossIncome(order)
      
      return [
        format(new Date(order.created_at), 'yyyy-MM-dd HH:mm'),
        order.id,
        order.source === 'bidding' ? 'Bursa Lelang' : 'Katalog Reguler',
        order.customer?.full_name || 'Mitra B2B',
        formatPaymentMethod(order.payment_method, order.xendit_payment_channel),
        translateStatus(order.status),
        itemSubtotal,
        ongkir,
        total
      ]
    })

    // Combine All Parts
    const finalData = [
      ...reportHeader,
      ...dataRows,
      [], // Spasi sebelum total
      ['', '', '', '', '', 'TOTAL KUMULATIF:', data.summary.total_revenue, data.summary.total_delivery_fee, data.summary.total_revenue + data.summary.total_delivery_fee]
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(finalData)
    
    // Merge the title and period cells to span across all 8 columns
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }
    ]

    // Auto-size columns for readability
    const wscols = [
      {wch: 18}, // Tanggal
      {wch: 38}, // ID Pesanan (panjang)
      {wch: 18}, // Jenis Penjualan
      {wch: 25}, // Pelanggan
      {wch: 20}, // Metode
      {wch: 18}, // Status
      {wch: 22}, // Subtotal
      {wch: 18}, // Ongkir
      {wch: 22}  // Total
    ]
    worksheet['!cols'] = wscols

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan')
    XLSX.writeFile(workbook, `Rekap_Distribusi_${format(new Date(startDate), 'yyyyMMdd')}_${format(new Date(endDate), 'yyyyMMdd')}.xlsx`)
  }

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
  }

  const translateStatus = (s: string) => {
    const statusMap: Record<string, string> = {
      unpaid: 'Belum Lunas',
      pending: 'Menunggu',
      processing: 'Dikemas',
      shipped: 'Diperjalanan',
      completed: 'Selesai',
      cancelled: 'Dibatalkan'
    }
    return statusMap[s] || s
  }


  return (
    <div className="font-sans space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/supplier/dashboard" className="p-3 bg-white rounded-full border border-[#EAE5D9] text-[#1A3626]/60 hover:text-amber-600 hover:border-amber-400 hover:bg-[#FAFAF8] transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#1A3626] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center text-[#F4EFE6] shadow-sm">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              Rekapitulasi Finansial
            </h1>
            <p className="text-[#1A3626]/60 font-medium text-sm mt-1">Unduh dan analisis laporan pendapatan usaha Anda.</p>
          </div>
        </div>
        <button
          onClick={exportToExcel}
          disabled={!data || data.orders.length === 0}
          className="flex items-center gap-2 px-6 py-3.5 rounded-full font-bold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-[#1A3626] text-[#F4EFE6] hover:bg-amber-600 border-none tracking-wide text-sm"
        >
          <Download className="w-4 h-4" />
          Unduh Excel
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[2rem] p-8 border border-[#EAE5D9] shadow-sm print:hidden">
        <h3 className="text-xl font-serif font-bold text-[#1A3626] mb-6 flex items-center gap-2">
          <Search className="w-5 h-5 text-amber-500" /> Filter Laporan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Periode Mulai</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none" 
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Periode Selesai</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none" 
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Status Logistik</label>
            <select 
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none"
            >
              <option value="all">Semua Status Logistik</option>
              <option value="belum_bayar">Belum Bayar</option>
              <option value="dikemas">Dikemas</option>
              <option value="dikirim">Dikirim</option>
              <option value="selesai">Selesai</option>
              <option value="dikembalikan">Dikembalikan / Komplain</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-2">Metode Transaksi</label>
            <select 
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#FAFAF8] border border-[#EAE5D9] text-[#1A3626] font-medium focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none"
            >
              <option value="all">Seluruh Metode</option>
              <option value="va">Transfer Bank (VA)</option>
              <option value="qris">Digital QRIS</option>
              <option value="cod">Bayar di Tempat (COD)</option>
              <option value="saldo">Saldo Keuangan (Lelang)</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button onClick={fetchRecap} className="bg-[#FAFAF8] border border-[#EAE5D9] hover:bg-[#F4EFE6] hover:border-amber-400 text-[#1A3626] px-8 py-3 rounded-xl text-sm font-bold tracking-wide transition-all shadow-sm">
            Terapkan Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-5 rounded-2xl font-bold text-sm border border-red-200 shadow-sm">{error}</div>
      ) : data ? (
        <div className="space-y-8">

          {(() => {
            const regularOrders = data.orders.filter((o: any) => o.source === 'catalog' || !o.source)
            const auctionOrders = data.orders.filter((o: any) => o.source === 'bidding')
            
            const regularRevenue = regularOrders.reduce((sum: number, o: any) => sum + getProductSubtotal(o), 0)
            const auctionRevenue = auctionOrders.reduce((sum: number, o: any) => sum + getProductSubtotal(o), 0)

            return (
              <>
                {/* Main Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#1A3626] p-8 rounded-[2rem] border border-[#2A4A38] shadow-sm print:border-[#EAE5D9] print:shadow-none print:bg-white print:text-[#1A3626]">
              <div className="text-[#F4EFE6]/70 text-[10px] font-bold uppercase tracking-widest mb-2">Sirkulasi Komoditas</div>
              <div className="text-3xl font-serif font-bold text-amber-500">{formatRupiah(data.summary.total_revenue)}</div>
            </div>
            <div className="bg-[#FAFAF8] p-8 rounded-[2rem] border border-[#EAE5D9] shadow-sm print:shadow-none">
              <div className="text-[#1A3626]/50 text-[10px] font-bold uppercase tracking-widest mb-2">Operasional Logistik</div>
              <div className="text-3xl font-serif font-bold text-[#1A3626]">{formatRupiah(data.summary.total_delivery_fee)}</div>
            </div>
            <div className="bg-amber-600 p-8 rounded-[2rem] border border-amber-500 shadow-sm relative overflow-hidden print:border-[#EAE5D9] print:shadow-none print:bg-white print:text-[#1A3626]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/50 rounded-full blur-2xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
              <div className="text-[#F4EFE6]/90 text-[10px] font-bold uppercase tracking-widest mb-2 relative z-10">Total Keseluruhan</div>
              <div className="text-3xl font-serif font-bold text-white relative z-10">{formatRupiah(data.summary.total_revenue + data.summary.total_delivery_fee)}</div>
            </div>
            <div className="bg-white p-8 rounded-[2rem] border border-[#EAE5D9] shadow-sm print:shadow-none">
              <div className="text-[#1A3626]/50 text-[10px] font-bold uppercase tracking-widest mb-2">Volume Distribusi</div>
              <div className="text-3xl font-serif font-bold text-[#1A3626]">{data.summary.total_orders} <span className="text-sm font-sans font-medium text-[#1A3626]/40">Kirim</span></div>
            </div>
          </div>

                {/* Breakdown Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
                  <div className="bg-white p-6 rounded-[1.5rem] border-2 border-emerald-100 flex items-center justify-between shadow-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span className="text-[#1A3626]/60 text-xs font-bold uppercase tracking-widest">Penjualan Reguler (Katalog)</span>
                      </div>
                      <div className="text-2xl font-serif font-bold text-[#1A3626]">{formatRupiah(regularRevenue)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-emerald-600/20">{regularOrders.length}</div>
                      <div className="text-[10px] text-[#1A3626]/40 font-bold uppercase tracking-widest">Transaksi</div>
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-[1.5rem] border-2 border-amber-100 flex items-center justify-between shadow-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        <span className="text-[#1A3626]/60 text-xs font-bold uppercase tracking-widest">Penjualan Lelang (Bidding)</span>
                      </div>
                      <div className="text-2xl font-serif font-bold text-[#1A3626]">{formatRupiah(auctionRevenue)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-amber-600/20">{auctionOrders.length}</div>
                      <div className="text-[10px] text-[#1A3626]/40 font-bold uppercase tracking-widest">Transaksi</div>
                    </div>
                  </div>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-[2rem] border border-[#EAE5D9] shadow-sm overflow-hidden print:shadow-none print:border-none">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#FAFAF8] text-[#1A3626]/50 border-b border-[#EAE5D9]">
                        <tr>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">Tanggal</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">ID Distribusi</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">Jenis Penjualan</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">Mitra / Penerima</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">Pembayaran</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">Status</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap text-right">Nilai Barang</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap text-right">Logistik</th>
                          <th className="p-5 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap text-right">Total Akhir</th>
                        </tr>
                      </thead>
                <tbody className="divide-y divide-[#EAE5D9]">
                  {data.orders.length > 0 ? (
                    data.orders.map((order: any) => {
                      const itemSubtotal = getProductSubtotal(order)
                      const grossIncome = getSupplierGrossIncome(order)
                      return (
                        <tr key={order.id} className="hover:bg-[#FAFAF8] transition-colors">
                          <td className="p-5 text-[#1A3626]/60 font-medium whitespace-nowrap">
                            {format(new Date(order.created_at), 'dd MMM yyyy, HH:mm', { locale: id })}
                          </td>
                                <td className="p-5 text-[#1A3626] font-bold text-xs uppercase tracking-widest">
                                  ...{order.id.split('-')[0]}
                                </td>
                                <td className="p-5">
                                  {order.source === 'bidding' ? (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold border border-amber-200/50">
                                      Bursa Lelang
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-200/50">
                                      Katalog Reguler
                                    </span>
                                  )}
                                </td>
                                <td className="p-5 font-bold text-[#1A3626]">
                            {order.customer?.full_name || 'Mitra Anonim'}
                          </td>
                          <td className="p-5 text-[#1A3626]/80 font-medium">
                            {formatPaymentMethod(order.payment_method, order.xendit_payment_channel)}
                          </td>
                          <td className="p-5 text-[#1A3626]/80 font-medium">
                            {translateStatus(order.status)}
                          </td>
                          <td className="p-5 text-[#1A3626] text-right font-serif font-bold text-base">
                            {formatRupiah(itemSubtotal)}
                          </td>
                          <td className="p-5 text-[#1A3626]/60 text-right font-medium">
                            {formatRupiah(Number(order.delivery_fee) || 0)}
                          </td>
                          <td className="p-5 font-serif font-bold text-amber-600 text-right text-lg">
                            {formatRupiah(grossIncome)}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-[#1A3626]/50 font-bold">
                        Tidak ada riwayat distribusi pada periode ini.
                      </td>
                    </tr>
                  )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )
              })()}
            </div>
          ) : null}
        </div>
      )
    }

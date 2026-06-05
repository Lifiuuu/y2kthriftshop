'use client'

import { useSupplierRekap } from './useSupplierRekap'
import { FileSpreadsheet, Download, Search, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import * as XLSX from 'xlsx'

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
      ['REKAPITULASI PENJUALAN TOKO'],
      [`Periode: ${format(new Date(startDate), 'dd MMMM yyyy', { locale: id })} - ${format(new Date(endDate), 'dd MMMM yyyy', { locale: id })}`],
      [], // Spasi
      ['Tanggal', 'ID Pesanan', 'Pelanggan', 'Metode', 'Status', 'Subtotal Produk (Rp)', 'Ongkir (Rp)', 'Total Akhir (Rp)']
    ]

    // Create Data Rows
    const dataRows = data.orders.map((order: any) => {
      const itemSubtotal = order.items.reduce((sum: number, item: any) => sum + (Number(item.quantity) * Number(item.unit_price)), 0)
      const ongkir = Number(order.delivery_fee) || 0
      const total = itemSubtotal + ongkir
      
      return [
        format(new Date(order.created_at), 'yyyy-MM-dd HH:mm'),
        order.id,
        order.customer?.full_name || 'Pelanggan',
        translatePayment(order.payment_method),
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
      ['', '', '', '', 'TOTAL KESELURUHAN:', data.summary.total_revenue, data.summary.total_delivery_fee, data.summary.total_revenue + data.summary.total_delivery_fee]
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
    XLSX.writeFile(workbook, `Rekap_Penjualan_${format(new Date(startDate), 'yyyyMMdd')}_${format(new Date(endDate), 'yyyyMMdd')}.xlsx`)
  }

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
  }

  const translateStatus = (s: string) => {
    const statusMap: Record<string, string> = {
      unpaid: 'Belum Dibayar',
      pending: 'Menunggu Konfirmasi',
      processing: 'Diproses',
      shipped: 'Dikirim',
      completed: 'Selesai',
      cancelled: 'Dibatalkan'
    }
    return statusMap[s] || s
  }

  const translatePayment = (p: string) => {
    const payMap: Record<string, string> = {
      cod: 'Bayar di Tempat (COD)',
      va: 'Virtual Account',
      qris: 'QRIS'
    }
    return payMap[p] || p
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--green-nature)]/10 flex items-center justify-center text-[var(--green-nature)]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            Rekap Penjualan
          </h1>
          <p className="text-slate-500 font-medium mt-1">Lihat dan ekspor laporan penjualan toko Anda.</p>
        </div>
        <button
          onClick={exportToExcel}
          disabled={!data || data.orders.length === 0}
          className="btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl shadow-lg shadow-[var(--green-nature)]/20 disabled:opacity-50 disabled:cursor-not-allowed bg-green-700 hover:bg-green-800 border-none"
        >
          <FileSpreadsheet className="w-4 h-4" />
          Export Excel
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm print:hidden">
        <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" /> Filter Laporan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Mulai</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field" 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Akhir</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field" 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Status Pesanan</label>
            <select 
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">Semua Status (Kecuali Batal)</option>
              <option value="completed">Selesai (Completed)</option>
              <option value="shipped">Dikirim (Shipped)</option>
              <option value="processing">Diproses (Processing)</option>
              <option value="pending">Menunggu (Pending)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Metode Pembayaran</label>
            <select 
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="input-field"
            >
              <option value="all">Semua Metode</option>
              <option value="va">Virtual Account</option>
              <option value="qris">QRIS</option>
              <option value="cod">COD</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={fetchRecap} className="bg-slate-800 hover:bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors">
            Terapkan Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--green-nature)]"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100">{error}</div>
      ) : data ? (
        <div className="space-y-6">


          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-[var(--emerald-soft)] to-white p-6 rounded-2xl border border-[var(--green-nature)]/20 shadow-sm print:border-slate-300 print:shadow-none">
              <div className="text-[var(--green-nature)] text-sm font-bold mb-1">Total Penjualan (Produk)</div>
              <div className="text-2xl font-black text-slate-800">{formatRupiah(data.summary.total_revenue)}</div>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-white p-6 rounded-2xl border border-amber-100 shadow-sm print:border-slate-300 print:shadow-none">
              <div className="text-amber-600 text-sm font-bold mb-1">Total Ongkos Kirim</div>
              <div className="text-2xl font-black text-slate-800">{formatRupiah(data.summary.total_delivery_fee)}</div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-2xl border border-indigo-200 shadow-sm print:border-slate-300 print:shadow-none relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-indigo-500"></div>
              <div className="text-indigo-600 text-sm font-bold mb-1">Total Keseluruhan</div>
              <div className="text-2xl font-black text-slate-900">{formatRupiah(data.summary.total_revenue + data.summary.total_delivery_fee)}</div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-white p-6 rounded-2xl border border-blue-100 shadow-sm print:border-slate-300 print:shadow-none">
              <div className="text-blue-600 text-sm font-bold mb-1">Total Pesanan</div>
              <div className="text-2xl font-black text-slate-800">{data.summary.total_orders} Pesanan</div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden print:shadow-none print:border-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-4 font-semibold whitespace-nowrap">Tanggal</th>
                    <th className="p-4 font-semibold whitespace-nowrap">ID Pesanan</th>
                    <th className="p-4 font-semibold whitespace-nowrap">Pelanggan</th>
                    <th className="p-4 font-semibold whitespace-nowrap">Metode</th>
                    <th className="p-4 font-semibold whitespace-nowrap">Status</th>
                    <th className="p-4 font-semibold whitespace-nowrap text-right">Subtotal</th>
                    <th className="p-4 font-semibold whitespace-nowrap text-right">Ongkir</th>
                    <th className="p-4 font-semibold whitespace-nowrap text-right">Total Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.orders.length > 0 ? (
                    data.orders.map((order: any) => {
                      const itemSubtotal = order.items.reduce((sum: number, item: any) => sum + (Number(item.quantity) * Number(item.unit_price)), 0)
                      return (
                        <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 text-slate-600 whitespace-nowrap">
                            {format(new Date(order.created_at), 'dd MMM yyyy, HH:mm', { locale: id })}
                          </td>
                          <td className="p-4 text-slate-500 font-mono text-xs">
                            ...{order.id.split('-')[0]}
                          </td>
                          <td className="p-4 font-medium text-slate-800">
                            {order.customer?.full_name || 'Pelanggan'}
                          </td>
                          <td className="p-4 text-slate-600">
                            {translatePayment(order.payment_method)}
                          </td>
                          <td className="p-4 text-slate-600">
                            {translateStatus(order.status)}
                          </td>
                          <td className="p-4 text-slate-800 text-right font-medium">
                            {formatRupiah(itemSubtotal)}
                          </td>
                          <td className="p-4 text-slate-600 text-right">
                            {formatRupiah(Number(order.delivery_fee) || 0)}
                          </td>
                          <td className="p-4 font-black text-[var(--green-nature)] text-right">
                            {formatRupiah(itemSubtotal + (Number(order.delivery_fee) || 0))}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        Tidak ada data pesanan pada periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

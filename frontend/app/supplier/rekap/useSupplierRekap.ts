import { useState, useEffect } from 'react'
import { api, SalesRecapResponse } from '@/lib/api'

export function useSupplierRekap() {
  const [data, setData] = useState<SalesRecapResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState('completed')
  const [paymentMethod, setPaymentMethod] = useState('all')

  const fetchRecap = async () => {
    try {
      setLoading(true)
      const params: Record<string, string> = {}
      if (startDate) params.start_date = startDate
      if (endDate) params.end_date = endDate
      if (status) params.status = status
      if (paymentMethod) params.payment_method = paymentMethod

      const result = await api.supplier.salesRecap(params)
      setData(result)
      
      // If dates weren't set, set them from backend defaults
      if (!startDate && result.summary.start_date) setStartDate(result.summary.start_date)
      if (!endDate && result.summary.end_date) setEndDate(result.summary.end_date)
    } catch (err: any) {
      setError(err.message || 'Gagal memuat rekap penjualan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecap()
  }, []) // Initial load

  return {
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
  }
}

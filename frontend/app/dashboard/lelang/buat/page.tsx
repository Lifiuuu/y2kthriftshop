'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api } from '@/lib/api'
import { ArrowLeft, Loader2, Megaphone } from 'lucide-react'
import Link from 'next/link'

const rfqSchema = z.object({
  item_name: z.string().min(3, 'Nama barang minimal 3 karakter'),
  category: z.string().min(1, 'Kategori wajib dipilih'),
  volume: z.number().min(10, 'Volume minimal 10 kg/satuan'),
  budget_limit: z.number().min(1000, 'Budget minimal Rp 1.000'),
  deadline: z.string().min(1, 'Batas akhir wajib diisi'),
  notes: z.string().optional(),
})

type RFQFormValues = z.infer<typeof rfqSchema>

export default function CreateRFQPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RFQFormValues>({
    resolver: zodResolver(rfqSchema),
  })

  const onSubmit = async (data: RFQFormValues) => {
    setIsSubmitting(true)
    setError(null)
    
    // Default location to Surabaya for MVP 
    // (in full prod, use MapPicker or current geolocation here too)
    const payload = {
      ...data,
      location_lat: -7.250445,
      location_lng: 112.768845
    }

    try {
      await api.bidding.createRequest(payload)
      router.push('/dashboard/lelang')
    } catch (err: any) {
      setError(err.message || 'Gagal membuat permintaan lelang.')
      setIsSubmitting(false)
    }
  }

  // Get tomorrow's date for minimum deadline
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/lelang" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Buat Permintaan Lelang</h1>
      </div>

      <div className="bg-[var(--amber-light)] border border-[var(--amber-sun)]/30 rounded-xl p-4 mb-6 flex gap-3 text-sm text-[#92400e]">
        <Megaphone className="w-5 h-5 shrink-0 text-[var(--amber-sun)]" />
        <p>
          Fitur lelang memungkinkan Anda menetapkan harga maksimal dan kebutuhan volume dalam jumlah besar. Pemasok di sekitar Anda akan bersaing memberikan penawaran terbaik.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 md:p-8 space-y-6">
        
        <div>
          <label className="input-label">Nama Barang Spesifik</label>
          <input 
            type="text" 
            className={`input ${errors.item_name ? 'error' : ''}`} 
            placeholder="Misal: Beras Merah Organik Premium"
            {...register('item_name')}
          />
          {errors.item_name && <p className="input-error">{errors.item_name.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="input-label">Kategori</label>
            <select className={`input ${errors.category ? 'error' : ''}`} {...register('category')}>
              <option value="">-- Pilih Kategori --</option>
              <option value="Sayur">Sayuran</option>
              <option value="Buah">Buah-buahan</option>
              <option value="Palawija">Palawija & Biji-bijian</option>
              <option value="Daging">Daging & Unggas</option>
              <option value="Ikan">Ikan & Seafood</option>
              <option value="Rempah">Bumbu & Rempah</option>
            </select>
            {errors.category && <p className="input-error">{errors.category.message}</p>}
          </div>

          <div>
            <label className="input-label">Volume Kebutuhan (Satuan)</label>
            <input 
              type="number" 
              className={`input ${errors.volume ? 'error' : ''}`} 
              placeholder="Minimal 10"
              {...register('volume', { valueAsNumber: true })}
            />
            {errors.volume && <p className="input-error">{errors.volume.message}</p>}
          </div>

          <div>
            <label className="input-label">Budget Maksimal per Satuan (Rp)</label>
            <input 
              type="number" 
              className={`input ${errors.budget_limit ? 'error' : ''}`} 
              placeholder="Misal: 15000"
              {...register('budget_limit', { valueAsNumber: true })}
            />
            {errors.budget_limit && <p className="input-error">{errors.budget_limit.message}</p>}
          </div>

          <div>
            <label className="input-label">Batas Akhir Penawaran</label>
            <input 
              type="date" 
              min={minDate}
              className={`input ${errors.deadline ? 'error' : ''}`} 
              {...register('deadline')}
            />
            {errors.deadline && <p className="input-error">{errors.deadline.message}</p>}
          </div>
        </div>

        <div>
          <label className="input-label">Catatan Tambahan (Opsional)</label>
          <textarea 
            className="input min-h-[100px]" 
            placeholder="Sebutkan spesifikasi khusus, misal: Tingkat kematangan 80%, ukuran sedang..."
            {...register('notes')}
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="pt-4 border-t flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Siarkan Permintaan'}
          </button>
        </div>
      </form>
    </div>
  )
}

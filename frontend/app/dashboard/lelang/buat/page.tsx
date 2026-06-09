'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api, Category, Unit } from '@/lib/api'
import { ArrowLeft, Loader2, Megaphone } from 'lucide-react'
import Link from 'next/link'

const rfqSchema = z.object({
  item_name: z.string().min(3, 'Nama barang minimal 3 karakter'),
  category: z.string().min(1, 'Kategori wajib dipilih'),
  volume: z.number().min(10, 'Volume minimal 10'),
  unit: z.string().min(1, 'Satuan wajib dipilih'),
  budget_limit: z.number().min(1000, 'Budget minimal Rp 1.000'),
  deadline: z.string().min(1, 'Batas akhir wajib diisi'),
  notes: z.string().optional(),
})

type RFQFormValues = z.infer<typeof rfqSchema>

export default function CreateRFQPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 3
  
  const [categories, setCategories] = useState<Category[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    Promise.all([api.categories.list(), api.units.list()])
      .then(([catRes, unitRes]) => {
        setCategories(catRes.categories || [])
        setUnits(unitRes.units || [])
      })
      .catch((err) => console.error("Failed to load categories/units", err))
      .finally(() => setIsLoadingData(false))
  }, [])

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors }
  } = useForm<RFQFormValues>({
    resolver: zodResolver(rfqSchema),
    mode: 'onTouched',
  })

  const onSubmit = async (data: RFQFormValues) => {
    // Safety Net: cegah pemanggilan API jika belum di langkah 3
    if (currentStep !== totalSteps) {
      return
    }

    setIsSubmitting(true)
    setError(null)
    
    // Append unit to item_name (e.g. "Beras Merah (Kg)")
    const finalItemName = `${data.item_name} (${data.unit})`

    const payload = {
      item_name: finalItemName,
      category: data.category,
      volume: data.volume,
      budget_limit: data.budget_limit,
      deadline: data.deadline,
      notes: data.notes,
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

  const handleNext = async (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault()
    
    let fieldsToValidate: (keyof RFQFormValues)[] = []
    if (currentStep === 1) fieldsToValidate = ['item_name', 'category']
    if (currentStep === 2) fieldsToValidate = ['volume', 'budget_limit', 'deadline']
    
    const isValid = await trigger(fieldsToValidate)
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/lelang" className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900">Buat Lelang Baru</h1>
      </div>

      <div className="glass-panel p-5 mb-8 flex gap-4 text-sm text-emerald-800 border-0 shadow-sm rounded-3xl bg-gradient-to-r from-emerald-50 to-transparent items-center">
        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 shadow-sm">
          <Megaphone className="w-6 h-6 text-emerald-600" />
        </div>
        <p className="font-medium leading-relaxed">
          Fitur lelang memungkinkan Anda menetapkan harga maksimal dan kebutuhan volume dalam jumlah besar. Pemasok di sekitar Anda akan bersaing memberikan penawaran terbaik.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs font-bold text-slate-500 mb-2 px-1">
          <span className={currentStep >= 1 ? 'text-emerald-600' : ''}>Informasi Produk</span>
          <span className={currentStep >= 2 ? 'text-emerald-600' : ''}>Spesifikasi Kebutuhan</span>
          <span className={currentStep >= 3 ? 'text-emerald-600' : ''}>Catatan Tambahan</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
          <div 
            className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out relative"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          >
            <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.png')] opacity-20 mix-blend-overlay"></div>
          </div>
        </div>
      </div>

      <form 
        onSubmit={handleSubmit(onSubmit)} 
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
            e.preventDefault()
            if (currentStep < totalSteps) handleNext(e)
            else handleSubmit(onSubmit)()
          }
        }}
        className="glass-panel p-8 rounded-3xl border-0 shadow-md bg-white"
      >
        
        {/* STEP 1: Informasi Produk */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-lg font-bold text-slate-900 border-b border-gray-100 pb-3 mb-6">Langkah 1: Informasi Produk</h3>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Nama Barang Spesifik <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.item_name ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                placeholder="Misal: Beras Merah Organik Premium"
                {...register('item_name')}
              />
              {errors.item_name && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.item_name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Kategori <span className="text-red-500">*</span></label>
              <select 
                disabled={isLoadingData}
                className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.category ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                {...register('category')}
              >
                <option value="">{isLoadingData ? "Memuat Kategori..." : "-- Pilih Kategori --"}</option>
                {categories.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.category.message}</p>}
            </div>
          </div>
        )}

        {/* STEP 2: Spesifikasi Kebutuhan */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-lg font-bold text-slate-900 border-b border-gray-100 pb-3 mb-6">Langkah 2: Spesifikasi Kebutuhan</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="block text-sm font-bold text-slate-700 mb-0">Volume & Satuan <span className="text-red-500">*</span></label>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <input 
                      type="number" 
                      className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.volume ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                      placeholder="Minimal 10"
                      {...register('volume', { valueAsNumber: true })}
                    />
                    {errors.volume && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.volume.message}</p>}
                  </div>
                  <div className="w-1/3">
                    <select 
                      disabled={isLoadingData}
                      className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.unit ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                      {...register('unit')}
                    >
                      <option value="">Pilih Satuan</option>
                      {units.map(u => (
                        <option key={u.id} value={u.symbol}>{u.symbol}</option>
                      ))}
                    </select>
                    {errors.unit && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.unit.message}</p>}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Budget Maksimal (Rp) / Satuan <span className="text-red-500">*</span></label>
                <input 
                  type="number" 
                  className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.budget_limit ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                  placeholder="Misal: 15000"
                  {...register('budget_limit', { valueAsNumber: true })}
                />
                {errors.budget_limit && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.budget_limit.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Batas Akhir Penawaran <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  min={minDate}
                  className={`w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${errors.deadline ? 'border-red-400 bg-red-50 focus:ring-red-500' : ''}`} 
                  {...register('deadline')}
                />
                {errors.deadline && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.deadline.message}</p>}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Catatan Tambahan */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="text-lg font-bold text-slate-900 border-b border-gray-100 pb-3 mb-6">Langkah 3: Catatan Tambahan</h3>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Deskripsi Spesifikasi Khusus (Opsional)</label>
              <textarea 
                className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all min-h-[120px]" 
                placeholder="Misal: Tingkat kematangan 80%, ukuran sedang, harus sudah dibersihkan..."
                {...register('notes')}
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 font-bold rounded-xl text-sm border border-red-200 shadow-sm">
                {error}
              </div>
            )}
          </div>
        )}

        <div className="pt-8 mt-8 border-t border-gray-100 flex justify-between items-center">
          {currentStep > 1 ? (
            <button 
              type="button" 
              onClick={handlePrev} 
              className="px-6 py-3 rounded-xl text-gray-500 font-bold hover:bg-gray-100 transition-colors"
            >
              Kembali
            </button>
          ) : (
            <div></div> // Spacer
          )}

          {currentStep < totalSteps ? (
            <button 
              type="button" 
              onClick={handleNext} 
              className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 hover:shadow-xl transition-all"
            >
              Selanjutnya
            </button>
          ) : (
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50 disabled:transform-none flex items-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Siarkan Permintaan'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

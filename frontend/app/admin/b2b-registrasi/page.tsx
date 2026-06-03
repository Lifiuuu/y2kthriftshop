'use client'

import { Loader2, Briefcase, Mail, Phone, MapPin, CheckCircle2, Copy } from 'lucide-react'
import { useAdminB2B } from './useAdminB2B'

export default function AdminB2BRegisterPage() {
  const { register, handleSubmit, errors, isSubmitting, toast, successData, onSubmit, dismissSuccess } = useAdminB2B()

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 text-center">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Briefcase className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Registrasi B2B Manual</h1>
        <p className="text-slate-500 mt-2">Daftarkan akun perusahaan (Supplier atau Customer B2B) secara manual oleh Admin.</p>
      </div>

      {successData && (
        <div className="mb-8 p-6 bg-emerald-50 border border-emerald-200 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="flex items-start gap-4 relative z-10">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            <div className="flex-1">
              <h3 className="text-xl font-bold text-emerald-900 mb-2">Akun Berhasil Dibuat</h3>
              <p className="text-emerald-700 mb-4">Email aktivasi/reset password telah dipicu. Anda dapat menyalin detail akun di bawah ini untuk diberikan ke PIC perusahaan.</p>
              
              <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm space-y-3 font-mono text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Email:</span>
                  <span className="font-bold text-slate-800">{successData.profile.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Peran:</span>
                  <span className="font-bold text-slate-800 uppercase">{successData.profile.role}</span>
                </div>
                {successData.store && (
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <span className="text-slate-500">ID Toko B2B:</span>
                    <span className="font-bold text-slate-800">{successData.store.id}</span>
                  </div>
                )}
              </div>

              <button 
                onClick={dismissSuccess}
                className="mt-6 px-4 py-2 bg-emerald-100 text-emerald-700 font-bold rounded-lg hover:bg-emerald-200 transition-colors"
              >
                Buat Akun Lainnya
              </button>
            </div>
          </div>
        </div>
      )}

      {!successData && (
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Peran Akun B2B</label>
                <div className="flex gap-4">
                  <label className="flex-1 relative">
                    <input type="radio" value="supplier" {...register('role')} className="peer sr-only" />
                    <div className="p-4 rounded-xl border-2 border-slate-200 peer-checked:border-emerald-500 peer-checked:bg-emerald-50 cursor-pointer transition-all text-center">
                      <span className="font-bold text-slate-700 peer-checked:text-emerald-700">Pemasok B2B</span>
                    </div>
                  </label>
                  <label className="flex-1 relative">
                    <input type="radio" value="customer" {...register('role')} className="peer sr-only" />
                    <div className="p-4 rounded-xl border-2 border-slate-200 peer-checked:border-emerald-500 peer-checked:bg-emerald-50 cursor-pointer transition-all text-center">
                      <span className="font-bold text-slate-700 peer-checked:text-emerald-700">Pembeli B2B</span>
                    </div>
                  </label>
                </div>
                {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email PIC</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input type="email" {...register('email')} className={`w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all ${errors.email ? 'border-red-300' : ''}`} placeholder="email@perusahaan.com" />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Lengkap PIC</label>
                <input type="text" {...register('full_name')} className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all ${errors.full_name ? 'border-red-300' : ''}`} placeholder="Cth: Budi Santoso" />
                {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Perusahaan / Usaha</label>
                <input type="text" {...register('business_name')} className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all ${errors.business_name ? 'border-red-300' : ''}`} placeholder="Cth: PT Agro Maju Sejahtera" />
                {errors.business_name && <p className="text-red-500 text-xs mt-1">{errors.business_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">No. HP PIC (Opsional)</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" {...register('phone')} className={`w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all ${errors.phone ? 'border-red-300' : ''}`} placeholder="08123456789" />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Alamat Perusahaan (Opsional)</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                <textarea {...register('business_address')} className={`w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all min-h-[100px] ${errors.business_address ? 'border-red-300' : ''}`} placeholder="Alamat lengkap operasional / kantor pusat..." />
              </div>
              {errors.business_address && <p className="text-red-500 text-xs mt-1">{errors.business_address.message}</p>}
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button 
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3.5 bg-[#0A4D26] hover:bg-[#07361A] text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 active:scale-95 transition-all flex items-center justify-center gap-2 min-w-[200px]"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Daftarkan Akun B2B'}
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className={`fixed bottom-6 right-6 px-6 py-3 rounded-xl text-white font-bold shadow-lg z-[9999] ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`}>{toast.msg}</div>}
    </div>
  )
}

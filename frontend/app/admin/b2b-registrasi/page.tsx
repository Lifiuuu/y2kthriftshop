'use client'

import { Loader2, Briefcase, Mail, Phone, MapPin, CheckCircle2, Copy } from 'lucide-react'
import { useAdminB2B } from './useAdminB2B'

export default function AdminB2BRegisterPage() {
  const { register, handleSubmit, errors, isSubmitting, toast, successData, onSubmit, dismissSuccess } = useAdminB2B()

  return (
    <div className="max-w-3xl mx-auto font-sans">
      <div className="mb-10 text-center">
        <div className="w-20 h-20 bg-[#1A3626] text-[#F4EFE6] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[#EAE5D9]">
          <Briefcase className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-[#1A3626] tracking-tight mb-3">Registrasi B2B Manual</h1>
        <p className="text-[#1A3626]/60 font-medium text-lg">Daftarkan akun perusahaan (Pemasok atau Pembeli B2B) secara manual oleh Admin.</p>
      </div>

      {successData && (
        <div className="mb-8 p-8 bg-[#FAFAF8] border border-[#EAE5D9] rounded-[2rem] relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3" />
          <div className="flex items-start gap-6 relative z-10">
            <CheckCircle2 className="w-10 h-10 text-[#1A3626] shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-2xl font-serif font-bold text-[#1A3626] mb-2">Akun Berhasil Dibuat</h3>
              <p className="text-[#1A3626]/70 font-medium mb-6">Email aktivasi dan instruksi reset kata sandi telah dikirim. Anda dapat menyalin detail akun di bawah ini untuk diberikan ke PIC perusahaan.</p>
              
              <div className="bg-white p-6 rounded-2xl border border-[#EAE5D9] shadow-sm space-y-4 font-mono text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[#1A3626]/50 font-bold uppercase tracking-widest text-[10px]">Email</span>
                  <span className="font-bold text-[#1A3626]">{successData.profile.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#1A3626]/50 font-bold uppercase tracking-widest text-[10px]">Peran</span>
                  <span className="font-bold text-[#1A3626] uppercase">{successData.profile.role}</span>
                </div>
                {successData.store && (
                  <div className="flex justify-between items-center pt-4 border-t border-[#EAE5D9]">
                    <span className="text-[#1A3626]/50 font-bold uppercase tracking-widest text-[10px]">ID Ekosistem B2B</span>
                    <span className="font-bold text-[#1A3626]">{successData.store.id}</span>
                  </div>
                )}
              </div>

              <button 
                onClick={dismissSuccess}
                className="mt-8 px-6 py-3 bg-[#1A3626] text-[#F4EFE6] font-bold rounded-full hover:bg-amber-600 shadow-sm transition-colors"
              >
                Daftarkan Akun Lainnya
              </button>
            </div>
          </div>
        </div>
      )}

      {!successData && (
        <div className="bg-white rounded-[2rem] p-10 border border-[#EAE5D9] shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Peran Akun B2B</label>
                <div className="flex gap-4">
                  <label className="flex-1 relative">
                    <input type="radio" value="supplier" {...register('role')} className="peer sr-only" />
                    <div className="p-4 rounded-2xl border-2 border-[#EAE5D9] peer-checked:border-[#1A3626] peer-checked:bg-[#FAFAF8] cursor-pointer transition-all text-center group">
                      <span className="font-bold text-[#1A3626]/60 group-hover:text-[#1A3626] peer-checked:text-[#1A3626]">Pemasok B2B</span>
                    </div>
                  </label>
                  <label className="flex-1 relative">
                    <input type="radio" value="customer" {...register('role')} className="peer sr-only" />
                    <div className="p-4 rounded-2xl border-2 border-[#EAE5D9] peer-checked:border-[#1A3626] peer-checked:bg-[#FAFAF8] cursor-pointer transition-all text-center group">
                      <span className="font-bold text-[#1A3626]/60 group-hover:text-[#1A3626] peer-checked:text-[#1A3626]">Pembeli B2B</span>
                    </div>
                  </label>
                </div>
                {errors.role && <p className="text-red-500 text-xs mt-2 font-medium">{errors.role.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Email PIC</label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-600" />
                  <input type="email" {...register('email')} className={`w-full pl-14 pr-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`} placeholder="email@perusahaan.com" />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-2 font-medium">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Nama Lengkap PIC</label>
                <input type="text" {...register('full_name')} className={`w-full px-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium ${errors.full_name ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`} placeholder="Cth: Budi Santoso" />
                {errors.full_name && <p className="text-red-500 text-xs mt-2 font-medium">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Nama Perusahaan / Usaha</label>
                <input type="text" {...register('business_name')} className={`w-full px-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium ${errors.business_name ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`} placeholder="Cth: PT Agro Maju Sejahtera" />
                {errors.business_name && <p className="text-red-500 text-xs mt-2 font-medium">{errors.business_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">No. HP PIC (Opsional)</label>
              <div className="relative">
                <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-600" />
                <input type="text" {...register('phone')} className={`w-full pl-14 pr-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all font-medium ${errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`} placeholder="08123456789" />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-2 font-medium">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#1A3626]/50 uppercase tracking-widest mb-3">Alamat Perusahaan (Opsional)</label>
              <div className="relative">
                <MapPin className="absolute left-5 top-5 w-5 h-5 text-amber-600" />
                <textarea {...register('business_address')} className={`w-full pl-14 pr-6 py-4 bg-[#FAFAF8] border border-[#EAE5D9] rounded-2xl text-[#1A3626] placeholder:text-[#1A3626]/30 focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 outline-none transition-all min-h-[120px] font-medium resize-y ${errors.business_address ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`} placeholder="Alamat lengkap operasional / kantor pusat..." />
              </div>
              {errors.business_address && <p className="text-red-500 text-xs mt-2 font-medium">{errors.business_address.message}</p>}
            </div>

            <div className="pt-8 border-t border-[#EAE5D9] flex justify-end">
              <button 
                type="submit"
                disabled={isSubmitting}
                className="px-10 py-4 bg-[#1A3626] hover:bg-amber-600 text-[#F4EFE6] rounded-full font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[240px]"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Daftarkan Akun B2B'}
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className={`fixed bottom-6 right-6 px-8 py-4 rounded-2xl font-bold shadow-xl z-[9999] text-sm ${toast.type === 'success' ? 'bg-[#1A3626] text-[#F4EFE6] border border-[#2A4A38]' : 'bg-red-600 text-white border border-red-700'}`}>{toast.msg}</div>}
    </div>
  )
}

'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { User, Mail, Phone, Shield, Save, Loader2, CheckCircle2, Camera } from 'lucide-react'

import { api } from '@/lib/api'

export default function SupplierProfilePage() {
  const { profile, loading, refreshProfile } = useAuth()
  
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isSaving, setIsSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
      setAvatarPreview(profile.avatar_url || null)
    }
  }, [profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setIsSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      let avatarUrl = profile.avatar_url

      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop()
        const fileName = `avatars/${profile.id}-${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('store-assets')
          .upload(fileName, avatarFile)
          
        if (uploadError) throw uploadError

        const { data: publicUrlData } = supabase.storage
          .from('store-assets')
          .getPublicUrl(fileName)
          
        avatarUrl = publicUrlData.publicUrl
      }

      await api.auth.updateProfile({
        full_name: fullName,
        phone: phone,
        avatar_url: avatarUrl
      })

      await refreshProfile()
      setSuccessMsg('Profil berhasil diperbarui!')
      setAvatarFile(null)
      
      // hide success message after 3 seconds
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.message || 'Terjadi kesalahan saat menyimpan profil.')
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#1A3626] mb-2">Profil Produsen</h1>
        <p className="text-slate-500">Kelola informasi data diri, kontak, dan foto profil akun Produsen Anda.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-[#EAE5D9] overflow-hidden">
        {/* Header Background */}
        <div className="h-32 bg-gradient-to-r from-[#1A3626] to-emerald-800 relative">
          <div className="absolute -bottom-12 left-8 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-24 h-24 rounded-full bg-white p-1.5 shadow-md relative overflow-hidden">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                <div className="w-full h-full rounded-full bg-amber-500 flex items-center justify-center text-4xl text-white font-serif font-bold">
                  {profile.full_name?.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Camera Overlay */}
              <div className="absolute inset-1.5 rounded-full bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setAvatarFile(e.target.files[0])
                  setAvatarPreview(URL.createObjectURL(e.target.files[0]))
                }
              }}
            />
          </div>
        </div>

        <div className="pt-16 p-8">
          {successMsg && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p className="font-medium">{successMsg}</p>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl">
              <p className="font-medium">{errorMsg}</p>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Email (Read Only) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" /> Email
                </label>
                <input 
                  type="email" 
                  value={profile.email} 
                  disabled
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
                />
                <p className="text-xs text-slate-400">Email digunakan untuk login dan tidak dapat diubah.</p>
              </div>

              {/* Role (Read Only) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-slate-400" /> Peran / Tipe Akun
                </label>
                <input 
                  type="text" 
                  value={profile.role === 'supplier' ? 'Produsen' : profile.role} 
                  disabled
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium capitalize"
                />
              </div>

              {/* Full Name */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" /> Nama Lengkap
                </label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masukkan nama lengkap Anda"
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

              {/* Phone */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" /> Nomor Telepon / WhatsApp
                </label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving || !fullName}
                className="px-6 py-3 bg-[#1A3626] hover:bg-[#12261a] text-white font-medium rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

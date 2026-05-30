'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'

const updatePasswordSchema = z
  .object({
    new_password: z.string().min(6, { message: 'Password baru minimal 6 karakter' }),
    confirm_password: z.string().min(6, { message: 'Konfirmasi password minimal 6 karakter' }),
  })
  .superRefine((values, ctx) => {
    if (values.new_password !== values.confirm_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirm_password'],
        message: 'Konfirmasi password tidak sama',
      })
    }
  })

type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>

function UpdatePasswordPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(updatePasswordSchema),
  })

  useEffect(() => {
    let mounted = true

    const checkRecoverySession = async () => {
      const { data } = await supabase.auth.getSession()

      if (!mounted) {
        return
      }

      if (!data.session) {
        setErrorMessage('Sesi pemulihan tidak ditemukan. Silakan minta link reset password baru.')
      }
    }

    void checkRecoverySession()

    return () => {
      mounted = false
    }
  }, [])

  const onSubmit = async (values: UpdatePasswordFormValues) => {
    setIsLoading(true)
    setSuccessMessage(null)
    setErrorMessage(null)

    try {
      const { error } = await supabase.auth.updateUser({
        password: values.new_password,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      setSuccessMessage('Password berhasil diperbarui. Anda akan diarahkan kembali ke halaman login.')

      window.setTimeout(() => {
        router.replace('/auth')
      }, 1400)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal memperbarui password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-gray-50 text-slate-900">
      {/* ── Premium Modern Left Branding Panel ───────────────────────────────── */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#042b15] overflow-hidden h-full">
        {/* Modern Mesh Gradient Backgrounds */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-600/20 rounded-full mix-blend-screen filter blur-[80px]"></div>
        <div className="absolute bottom-[-10%] right-[-20%] w-[600px] h-[600px] bg-amber-500/10 rounded-full mix-blend-screen filter blur-[100px]"></div>
        
        {/* Subtle dot pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        {/* Top Branding */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Link href="/" className="text-3xl font-bold tracking-tighter text-white">
            Agri<span className="text-amber-400">Direct</span>
          </Link>
          <Link href="/auth" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-md transition hover:bg-white/10 hover:scale-105">
            <ArrowLeft className="h-4 w-4" />
            Login
          </Link>
        </div>

        {/* Hero Typography & Value Prop */}
        <div className="relative z-10 max-w-lg space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-medium text-emerald-50 tracking-wide uppercase">Platform Rantai Pasok Modern</span>
          </div>
          
          <h2 className="text-5xl font-bold tracking-tight leading-[1.15] !text-white">
            <span className="!text-white drop-shadow-md">Masa Depan</span> <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400 drop-shadow-sm">
              Sektor Primer
            </span>
          </h2>
          
          <p className="text-emerald-50/80 text-lg leading-relaxed max-w-md font-light">
            Hubungkan diri Anda langsung ke jaringan rantai pasok pendek berbasis geolokasi. Lebih cepat, aman, dan tanpa perantara.
          </p>
        </div>

        {/* Premium Glassmorphism Stats Card */}
        <div className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex items-center justify-between gap-4 mt-auto">
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-white">100%</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Transparan</span>
          </div>
          <div className="w-px h-12 bg-white/10"></div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-white">0%</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Tengkulak</span>
          </div>
          <div className="w-px h-12 bg-white/10"></div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-amber-400">24/7</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Akses Pasar</span>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ───────────────────────────────────────────────── */}
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[480px] bg-white/95 backdrop-blur-md shadow-2xl shadow-emerald-950/5 rounded-2xl p-8 md:p-10 border border-gray-100">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="text-2xl font-semibold tracking-tight text-slate-900">
              Agri<span className="text-emerald-600">Direct</span>
            </Link>
          </div>

            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
                <KeyRound className="h-3.5 w-3.5" />
                Update password
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Set password baru
              </h2>
              <p className="max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                Masukkan password baru dua kali untuk memastikan tidak ada salah ketik sebelum penyimpanan.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="new_password">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new_password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`w-full pl-11 pr-12 py-3.5 bg-white border rounded-xl outline-none transition-all text-slate-900 placeholder:text-gray-400 ${
                      errors.new_password ? 'border-rose-300 focus:ring-2 focus:ring-rose-500 focus:border-rose-500' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500'
                    }`}
                    placeholder="••••••••"
                    {...register('new_password')}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((current) => !current)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                    aria-label={showNewPassword ? 'Sembunyikan password baru' : 'Tampilkan password baru'}
                    disabled={isLoading}
                  >
                    {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.new_password && <p className="mt-2 text-sm text-rose-600">{errors.new_password.message}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="confirm_password">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`w-full pl-11 pr-12 py-3.5 bg-white border rounded-xl outline-none transition-all text-slate-900 placeholder:text-gray-400 ${
                      errors.confirm_password ? 'border-rose-300 focus:ring-2 focus:ring-rose-500 focus:border-rose-500' : 'border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500'
                    }`}
                    placeholder="••••••••"
                    {...register('confirm_password')}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirm_password && <p className="mt-2 text-sm text-rose-600">{errors.confirm_password.message}</p>}
              </div>

              {errorMessage && (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{errorMessage}</p>
                </div>
              )}

              {successMessage && (
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{successMessage}</p>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full rounded-xl shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                <span>{isLoading ? 'Menyimpan...' : 'Update Password'}</span>
              </button>

              <div className="flex items-center justify-between gap-4 text-sm text-slate-600">
                <Link href="/auth" className="font-medium text-emerald-700 transition hover:text-emerald-800">
                  Kembali ke login
                </Link>
                <Link href="/diagnostics" className="font-medium text-slate-500 transition hover:text-slate-800">
                  Diagnostics
                </Link>
              </div>
            </form>
          </div>
        </section>
    </main>
  )
}

export default function UpdatePasswordRoute() {
  return <UpdatePasswordPage />
}
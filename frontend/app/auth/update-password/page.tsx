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
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#edf7f0_45%,#ffffff_100%)] text-slate-900">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-[0.98fr_1.02fr]">
        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_34%),linear-gradient(135deg,#0b1220_0%,#123524_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '26px 26px' }} />

          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="text-2xl font-semibold tracking-tight text-white">
              Agri<span className="text-amber-300">Direct</span>
            </Link>
            <Link href="/auth" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10">
              <ArrowLeft className="h-4 w-4" />
              Login
            </Link>
          </div>

          <div className="relative z-10 max-w-xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              Password recovery active
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl font-semibold leading-tight tracking-tight">
                Buat password baru untuk melanjutkan ke akun Anda.
              </h1>
              <p className="max-w-lg text-base leading-7 text-white/75">
                Gunakan password yang kuat dan unik. Setelah tersimpan, Anda akan diarahkan kembali ke halaman login.
              </p>
            </div>

            <div className="grid max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
                <p className="text-2xl font-semibold">1</p>
                <p className="mt-1 text-sm text-white/70">Buat password baru</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
                <p className="text-2xl font-semibold">2</p>
                <p className="mt-1 text-sm text-white/70">Masuk kembali</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-140 rounded-4xl border border-slate-200/80 bg-white/95 p-7 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur sm:p-10">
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
                    className={`h-12 w-full rounded-2xl border bg-white pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-100 ${
                      errors.new_password ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-emerald-400'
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
                    className={`h-12 w-full rounded-2xl border bg-white pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-100 ${
                      errors.confirm_password ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-emerald-400'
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
                className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-70"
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
      </div>
    </main>
  )
}

export default function UpdatePasswordRoute() {
  return <UpdatePasswordPage />
}
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Loader2, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Alamat email tidak valid' }),
})

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setIsLoading(true)
    setSuccessMessage(null)
    setErrorMessage(null)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      setSuccessMessage(
        'Tautan reset password sudah dikirim. Silakan cek email Anda dan buka link untuk membuat password baru.'
      )
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal mengirim tautan reset password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#eef6f1_48%,#ffffff_100%)] text-slate-900">
      <div className="mx-auto grid min-h-screen w-full max-w-7xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.22),transparent_36%),linear-gradient(135deg,#0f172a_0%,#123524_100%)] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '26px 26px' }} />

          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="text-2xl font-semibold tracking-tight text-white">
              Agri<span className="text-amber-300">Direct</span>
            </Link>
            <Link href="/auth" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10">
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
          </div>

          <div className="relative z-10 max-w-xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              Reset password aman lewat Supabase
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl font-semibold leading-tight tracking-tight">
                Pulihkan akses akun tanpa mengorbankan pengalaman.
              </h1>
              <p className="max-w-lg text-base leading-7 text-white/75">
                Masukkan email akun Anda. Kami akan mengirim link untuk membuat password baru dan melanjutkan login dengan aman.
              </p>
            </div>

            <div className="grid max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
                <p className="text-2xl font-semibold">1</p>
                <p className="mt-1 text-sm text-white/70">Email reset</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur">
                <p className="text-2xl font-semibold">2</p>
                <p className="mt-1 text-sm text-white/70">Buat password baru</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-135 rounded-4xl border border-slate-200/80 bg-white/95 p-7 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur sm:p-10">
            <div className="mb-8 lg:hidden">
              <Link href="/" className="text-2xl font-semibold tracking-tight text-slate-900">
                Agri<span className="text-emerald-600">Direct</span>
              </Link>
            </div>

            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
                <Mail className="h-3.5 w-3.5" />
                Forgot password
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Kirim link reset password
              </h2>
              <p className="max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                Setelah link diterima, Anda akan diarahkan ke halaman update password untuk menetapkan sandi baru.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className={`h-12 w-full rounded-2xl border bg-white pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-100 ${
                      errors.email ? 'border-rose-300 focus:border-rose-400' : 'border-slate-200 focus:border-emerald-400'
                    }`}
                    placeholder="nama@email.com"
                    {...register('email')}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>}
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
                <span>{isLoading ? 'Mengirim...' : 'Kirim link reset'}</span>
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

export default function ForgotPasswordRoute() {
  return <ForgotPasswordPage />
}
'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { Leaf, Store, Mail, Lock, User, Phone, Loader2 } from 'lucide-react'
import Link from 'next/link'

// Base schemas
const loginSchema = z.object({
  email: z.string().email({ message: 'Alamat email tidak valid' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter' }),
})

const registerSchema = loginSchema.extend({
  full_name: z.string().min(3, { message: 'Nama lengkap minimal 3 karakter' }),
  phone: z.string().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>
type RegisterFormValues = z.infer<typeof registerSchema>

function AuthContent() {
  const searchParams = useSearchParams()
  const { session, profile, refreshProfile } = useAuth()
  
  const [isLogin, setIsLogin] = useState(true)
  const [role, setRole] = useState<'customer' | 'supplier'>('customer')
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Wait until mounted to use search params reliably
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Auto-redirect if already logged in
  useEffect(() => {
    if (session && profile && mounted) {
      const redirectTo = searchParams.get('redirect')
      if (redirectTo) {
        window.location.href = redirectTo
      } else if (profile.role === 'admin') {
        window.location.href = '/admin/dashboard'
      } else if (profile.role === 'supplier') {
        window.location.href = '/supplier/dashboard'
      } else if (profile.role === 'customer') {
        window.location.href = '/dashboard'
      } else {
        window.location.href = '/'
      }
    }
  }, [session, profile, mounted, searchParams])

  const {
    register: regLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const {
    register: regRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const onLogin = async (data: LoginFormValues) => {
    setIsLoading(true)
    setGlobalError(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        setGlobalError(error.message === 'Invalid login credentials'
          ? 'Email atau password salah.'
          : error.message)
        return
      }

      // Refresh context to pull the profile, the useEffect above will redirect
      await refreshProfile()
    } finally {
      setIsLoading(false)
    }
  }

  const onRegister = async (data: RegisterFormValues) => {
    setIsLoading(true)
    setGlobalError(null)

    // 1. Register with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { role }, // store role in user_metadata
      }
    })

    if (authError) {
      setGlobalError(authError.message)
      return
    }

    // Some Supabase projects may not return `user` immediately (email confirm flows).
    // Try to resolve the user from the session if missing.
    // If Supabase returns a user immediately (no email confirmation), proceed.
    // Otherwise (email confirmation required) do not call getSession here because
    // it may attempt a refresh without a refresh token and throw the error
    // seen in the console. Instead inform the user to confirm their email.
    let user = authData.user ?? null
    if (!user) {
      // Email confirmation flow: prompt the user to check their inbox.
      setGlobalError('Pendaftaran berhasil. Silakan cek email Anda untuk konfirmasi sebelum melanjutkan.')
      setIsLoading(false)
      return
    }

    // 2. Create profile via Laravel API
    try {
      await api.auth.register({
        id: user.id,
        email: data.email,
        full_name: data.full_name,
        role: role,
        phone: data.phone,
      })

      // Refresh context, redirect handled by useEffect
      await refreshProfile()

    } catch (err: any) {
      setGlobalError(err.message || 'Gagal menyimpan profil pengguna. Hubungi admin.')
      // Rollback auth could go here if needed, but for MVP we show error
      return
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return null // Avoid hydration mismatch

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Left side: Branding/Hero */}
      <div className="w-full md:w-5/12 bg-gradient-to-br from-[var(--green-deep)] to-[var(--green-nature)] text-white p-8 md:p-12 flex flex-col justify-between hidden md:flex relative overflow-hidden">
        {/* Subtle pattern background */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        <div className="relative z-10">
          <Link href="/" className="logo text-white text-2xl mb-12 inline-block">
            Agri<span className="text-[var(--amber-sun)]">Direct</span>
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Pasar Pangan <br />
            <span className="text-[var(--amber-sun)]">Hibrida</span> Masa Depan
          </h1>
          <p className="text-lg opacity-90 leading-relaxed mb-8 max-w-md">
            Hubungkan diri Anda langsung ke sumber pangan terbaik. Beli langsung atau ikut lelang pengadaan tanpa perantara.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur px-4 py-3 rounded-lg border border-white/20">
              <p className="font-bold text-xl">100%</p>
              <p className="text-sm opacity-80">Transparan</p>
            </div>
            <div className="bg-white/10 backdrop-blur px-4 py-3 rounded-lg border border-white/20">
              <p className="font-bold text-xl">0</p>
              <p className="text-sm opacity-80">Tengkulak</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Form */}
      <div className="w-full md:w-7/12 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[440px] bg-white rounded-2xl shadow-[var(--shadow-lg)] p-8 border border-gray-100">
          
          {/* Mobile Logo */}
          <div className="md:hidden mb-8 text-center">
            <Link href="/" className="logo justify-center text-2xl">
              Agri<span>Direct</span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {isLogin ? 'Selamat Datang Kembali' : 'Mulai Bersama Kami'}
            </h2>
            <p className="text-gray-500 text-sm">
              {isLogin 
                ? 'Masukkan kredensial Anda untuk mengakses akun.' 
                : 'Buat akun untuk bertransaksi di AgriDirect.'}
            </p>
          </div>

          {/* Toggle Login/Register */}
          <div className="tabs mb-8">
            <button 
              className={`tab ${isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(true); setGlobalError(null) }}
            >
              Masuk
            </button>
            <button 
              className={`tab ${!isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(false); setGlobalError(null) }}
            >
              Daftar
            </button>
          </div>

          {globalError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-6 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠️</span>
              <span>{globalError}</span>
            </div>
          )}

          {isLogin ? (
            /* ── Login Form ─────────────────────────────────────────────────── */
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-5">
              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="email" 
                    className={`input pl-10 ${loginErrors.email ? 'error' : ''}`} 
                    placeholder="nama@email.com"
                    {...regLogin('email')}
                  />
                </div>
                {loginErrors.email && <p className="input-error">{loginErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="password" 
                    className={`input pl-10 ${loginErrors.password ? 'error' : ''}`} 
                    placeholder="••••••••"
                    {...regLogin('password')}
                  />
                </div>
                {loginErrors.password && <p className="input-error">{loginErrors.password.message}</p>}
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-2" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Masuk Sekarang'}
              </button>
            </form>
          ) : (
            /* ── Register Form ──────────────────────────────────────────────── */
            <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-5">
              
              <div className="mb-6">
                <label className="input-label mb-2">Saya ingin mendaftar sebagai:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`flex flex-col items-center justify-center gap-2 p-4 border rounded-xl transition-all ${
                      role === 'customer' 
                        ? 'border-[var(--green-nature)] bg-[var(--green-mist)] text-[var(--green-deep)]' 
                        : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <User className={`w-6 h-6 ${role === 'customer' ? 'text-[var(--green-nature)]' : ''}`} />
                    <span className="font-semibold text-sm">Konsumen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('supplier')}
                    className={`flex flex-col items-center justify-center gap-2 p-4 border rounded-xl transition-all ${
                      role === 'supplier' 
                        ? 'border-[var(--amber-sun)] bg-[var(--amber-light)] text-[#92400e]' 
                        : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <Store className={`w-6 h-6 ${role === 'supplier' ? 'text-[var(--amber-sun)]' : ''}`} />
                    <span className="font-semibold text-sm">Pemasok</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="input-label">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    className={`input pl-10 ${registerErrors.full_name ? 'error' : ''}`} 
                    placeholder="Budi Santoso"
                    {...regRegister('full_name')}
                  />
                </div>
                {registerErrors.full_name && <p className="input-error">{registerErrors.full_name.message}</p>}
              </div>

              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="email" 
                    className={`input pl-10 ${registerErrors.email ? 'error' : ''}`} 
                    placeholder="nama@email.com"
                    {...regRegister('email')}
                  />
                </div>
                {registerErrors.email && <p className="input-error">{registerErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">No. Handphone (Opsional)</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="tel" 
                    className={`input pl-10 ${registerErrors.phone ? 'error' : ''}`} 
                    placeholder="081234567890"
                    {...regRegister('phone')}
                  />
                </div>
                {registerErrors.phone && <p className="input-error">{registerErrors.phone.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="password" 
                    className={`input pl-10 ${registerErrors.password ? 'error' : ''}`} 
                    placeholder="••••••••"
                    {...regRegister('password')}
                  />
                </div>
                {registerErrors.password && <p className="input-error">{registerErrors.password.message}</p>}
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-4" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Daftar Sekarang'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-deep)]" /></div>}>
      <AuthContent />
    </Suspense>
  )
}

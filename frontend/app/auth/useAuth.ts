'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api'
import { useAuth as useAuthContext } from '@/contexts/AuthContext'

// ── Schemas ──────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email({ message: 'Alamat email tidak valid' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter' }),
})

export const registerSchema = loginSchema.extend({
  full_name: z.string().min(3, { message: 'Nama lengkap minimal 3 karakter' }),
  phone: z.string().optional(),
  confirm_password: z.string().min(6, { message: 'Konfirmasi password minimal 6 karakter' }),
}).superRefine((values, ctx) => {
  if (values.password !== values.confirm_password) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirm_password'],
      message: 'Konfirmasi password tidak sama',
    })
  }
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth() {
  const searchParams = useSearchParams()
  const { session, profile, refreshProfile } = useAuthContext()

  const [isLogin, setIsLogin] = useState(true)
  const [role, setRole] = useState<'customer' | 'supplier'>('customer')
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Mount guard to avoid hydration mismatch
  useEffect(() => setMounted(true), [])

  // Auto-redirect when already logged in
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

  // Login form
  const {
    register: regLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  // Register form
  const {
    register: regRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const switchToLogin = () => { setIsLogin(true); setGlobalError(null); setErrorMessage(null) }
  const switchToRegister = () => { setIsLogin(false); setGlobalError(null); setErrorMessage(null) }
  const toggleLoginPassword = () => setShowLoginPassword(v => !v)
  const toggleRegisterPassword = () => setShowRegisterPassword(v => !v)
  const toggleConfirmPassword = () => setShowConfirmPassword(v => !v)

  const onLogin = async (data: LoginFormValues) => {
    setIsLoading(true)
    setGlobalError(null)
    setErrorMessage(null)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      if (error) {
        throw new Error(
          error.message === 'Invalid login credentials'
            ? 'Email atau password salah.'
            : error.message
        )
      }

      // Wait for session to be fully synchronized in the client
      let attempts = 0
      while (attempts < 10) {
        const sessionCheck = await supabase.auth.getSession()
        if (sessionCheck.data.session) {
          break
        }
        await new Promise(resolve => setTimeout(resolve, 50))
        attempts++
      }

      await refreshProfile()
    } catch (err: any) {
      const message = err.message || err.response?.data?.message || 'Gagal masuk. Hubungi admin.'
      setErrorMessage(message)
    } finally {
      setIsLoading(false)
    }
  }

  const onGoogleLogin = async () => {
    setIsLoading(true)
    setGlobalError(null)
    setErrorMessage(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      if (error) {
        setGlobalError(error.message)
        setIsLoading(false)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal login dengan Google.'
      setGlobalError(message)
      setIsLoading(false)
    }
  }

  const onRegister = async (data: RegisterFormValues) => {
    setIsLoading(true)
    setGlobalError(null)
    setErrorMessage(null)

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          role,
          full_name: data.full_name,
          phone: data.phone ?? null,
        },
      },
    })

    if (authError) {
      setGlobalError(authError.message)
      setIsLoading(false)
      return
    }

    let user = authData.user ?? null
    if (!user) {
      setGlobalError('Pendaftaran berhasil. Silakan cek email Anda untuk konfirmasi sebelum melanjutkan.')
      setIsLoading(false)
      return
    }

    try {
      await api.auth.register({
        id: user.id,
        email: data.email,
        full_name: data.full_name,
        role: role,
        phone: data.phone,
      })
      // Wait for session to be fully synchronized in the client
      let attempts = 0
      while (attempts < 10) {
        const sessionCheck = await supabase.auth.getSession()
        if (sessionCheck.data.session) {
          break
        }
        await new Promise(resolve => setTimeout(resolve, 50))
        attempts++
      }

      await refreshProfile()
    } catch (err: any) {
      setGlobalError(err.message || 'Gagal menyimpan profil pengguna. Hubungi admin.')
    } finally {
      setIsLoading(false)
    }
  }

  return {
    // UI state
    mounted,
    isLogin,
    role,
    globalError,
    errorMessage,
    isLoading,
    showLoginPassword,
    showRegisterPassword,
    showConfirmPassword,
    // Form instances
    regLogin,
    handleLoginSubmit,
    loginErrors,
    regRegister,
    handleRegisterSubmit,
    registerErrors,
    // Handlers
    switchToLogin,
    switchToRegister,
    setRole,
    toggleLoginPassword,
    toggleRegisterPassword,
    toggleConfirmPassword,
    onLogin,
    onGoogleLogin,
    onRegister,
  }
}

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'

// ── Schema ────────────────────────────────────────────────────────────────────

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

export type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useUpdatePassword() {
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

  return {
    register,
    handleSubmit,
    errors,
    isLoading,
    successMessage,
    errorMessage,
    showNewPassword,
    showConfirmPassword,
    toggleNewPassword: () => setShowNewPassword((v) => !v),
    toggleConfirmPassword: () => setShowConfirmPassword((v) => !v),
    onSubmit,
  }
}

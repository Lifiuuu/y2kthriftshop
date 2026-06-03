'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase'

// ── Schema ────────────────────────────────────────────────────────────────────

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Alamat email tidak valid' }),
})

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useForgotPassword() {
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

  return {
    register,
    handleSubmit,
    errors,
    isLoading,
    successMessage,
    errorMessage,
    onSubmit,
  }
}

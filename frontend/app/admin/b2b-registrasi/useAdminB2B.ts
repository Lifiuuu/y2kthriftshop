'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api } from '@/lib/api'

export const b2bRegisterSchema = z.object({
  full_name: z.string().min(3, 'Nama PIC wajib diisi'),
  business_name: z.string().min(3, 'Nama Usaha wajib diisi'),
  email: z.string().email('Format email tidak valid'),
  role: z.enum(['supplier', 'customer']),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional().or(z.literal('')),
  business_address: z.string().optional(),
})

export type B2BRegisterFormValues = z.infer<typeof b2bRegisterSchema>

export function useAdminB2B() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [successData, setSuccessData] = useState<any>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<B2BRegisterFormValues>({
    resolver: zodResolver(b2bRegisterSchema),
    defaultValues: {
      role: 'supplier',
    }
  })

  const onSubmit = async (data: B2BRegisterFormValues) => {
    setIsSubmitting(true)
    setSuccessData(null)
    try {
      const res = await api.admin.b2bRegister({
        ...data,
        phone: data.phone || undefined,
        business_address: data.business_address || undefined,
      })
      setToast({ msg: 'Akun B2B berhasil dibuat!', type: 'success' })
      setSuccessData(res)
      reset()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal membuat akun B2B', type: 'error' })
    } finally {
      setIsSubmitting(false)
      setTimeout(() => setToast(null), 5000)
    }
  }

  const dismissSuccess = () => setSuccessData(null)

  return { register, handleSubmit, errors, isSubmitting, toast, successData, onSubmit, dismissSuccess }
}

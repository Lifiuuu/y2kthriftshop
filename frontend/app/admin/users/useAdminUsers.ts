'use client'

import { useState, useEffect } from 'react'
import { api, Profile } from '@/lib/api'
import { useDebounce } from 'use-debounce'

export function useAdminUsers() {
  const [users, setUsers] = useState<Profile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch] = useDebounce(search, 500)
  const [isProcessing, setIsProcessing] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    loadUsers()
  }, [debouncedSearch])

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const res = await api.admin.users(debouncedSearch ? { search: debouncedSearch } : {})
      setUsers(res.data || [])
    } catch (err) {
      console.error(err)
      setToast({ msg: 'Gagal memuat pengguna', type: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  const toggleBan = async (id: string, isBanned: boolean) => {
    setIsProcessing(id)
    try {
      if (isBanned) {
        await api.admin.unbanUser(id)
        setToast({ msg: 'Akun berhasil diaktifkan', type: 'success' })
      } else {
        await api.admin.banUser(id)
        setToast({ msg: 'Akun berhasil diblokir', type: 'success' })
      }
      await loadUsers()
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal mengubah status akun', type: 'error' })
    } finally {
      setIsProcessing(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const resetPassword = async (id: string) => {
    if (!confirm('Kirim email reset password ke pengguna ini?')) return
    setIsProcessing(id)
    try {
      await api.admin.resetPassword(id)
      setToast({ msg: 'Email reset password telah dikirim', type: 'success' })
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal mereset password', type: 'error' })
    } finally {
      setIsProcessing(null)
      setTimeout(() => setToast(null), 3000)
    }
  }

  return {
    users, isLoading,
    search, setSearch,
    isProcessing, toggleBan, resetPassword,
    toast
  }
}

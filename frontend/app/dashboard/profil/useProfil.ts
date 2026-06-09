'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export const profilSchema = z.object({
  full_name: z.string().min(3, 'Nama minimal 3 karakter'),
  phone: z.string().min(10, 'Nomor telepon tidak valid').optional().or(z.literal('')),
})

export type ProfilFormValues = z.infer<typeof profilSchema>

export interface UserAddress {
  id: string
  user_id: string
  label: string
  full_address: string
  latitude: number
  longitude: number
  is_default: boolean
}

export function useProfil() {
  const { session, refreshProfile } = useAuth()
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  // Data alamat
  const [addresses, setAddresses] = useState<UserAddress[]>([])
  
  // State form tambah alamat
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newFullAddress, setNewFullAddress] = useState('')
  const [newLat, setNewLat] = useState(0)
  const [newLng, setNewLng] = useState(0)
  const [isSavingAddress, setIsSavingAddress] = useState(false)
  
  // Map search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const {
    register, handleSubmit, reset, watch,
    formState: { errors, isDirty }
  } = useForm<ProfilFormValues>({
    resolver: zodResolver(profilSchema),
    defaultValues: { full_name: '', phone: '' },
  })

  useEffect(() => {
    loadData()
  }, [session])

  const loadData = async () => {
    if (!session?.user?.id) return
    setIsLoading(true)
    try {
      // 1. Fetch profile
      const res = await api.auth.me()
      if (res.profile) {
        reset({
          full_name: res.profile.full_name || '',
          phone: res.profile.phone || '',
        })
      }

      // 2. Fetch addresses
      await loadAddresses()
    } catch (err) {
      console.error('Failed to load profile', err)
    } finally {
      setIsLoading(false)
    }
  }

  const loadAddresses = async () => {
    if (!session?.user?.id) return
    const { data, error } = await supabase
      .from('user_addresses')
      .select('*')
      .eq('user_id', session.user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })
    
    if (!error && data) {
      setAddresses(data)
    }
  }

  const onSubmitProfil = async (data: ProfilFormValues) => {
    setIsSaving(true)
    setToast(null)
    try {
      await api.auth.updateProfile({
        full_name: data.full_name,
        phone: data.phone || undefined,
      })
      await refreshProfile()
      reset(data)
      setToast({ msg: 'Profil berhasil diperbarui!', type: 'success' })
    } catch (err: any) {
      setToast({ msg: err.message || 'Gagal menyimpan profil.', type: 'error' })
    } finally {
      setIsSaving(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  // ── Address Geolocation & Map ────────────────────────────────────────────────
  const fetchAddressFromCoords = async (latitude: number, longitude: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
      const data = await res.json()
      if (data?.address) {
        const addr = data.address
        const parts = [addr.road, addr.village || addr.suburb, addr.county || addr.city, addr.state].filter(Boolean)
        setNewFullAddress(parts.join(', '))
      }
    } catch (e) { console.error('Reverse geocoding failed', e) }
  }

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) { alert('Geolokasi tidak didukung browser Anda.'); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setNewLat(latitude)
        setNewLng(longitude)
        fetchAddressFromCoords(latitude, longitude)
      },
      () => { alert('Gagal mengambil lokasi. Pastikan izin diberikan.') }
    )
  }

  const handleMapChange = async (lat: number, lng: number) => {
    setNewLat(lat)
    setNewLng(lng)
    fetchAddressFromCoords(lat, lng)
  }

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=id`)
      setSearchResults(await res.json())
    } catch (e) { console.error('Search failed', e) }
    finally { setIsSearching(false) }
  }

  const handleSelectSearchResult = (result: any) => {
    const lat = parseFloat(result.lat)
    const lng = parseFloat(result.lon)
    setNewLat(lat)
    setNewLng(lng)
    setNewFullAddress(result.display_name)
    setSearchResults([])
    setSearchQuery('')
  }

  // ── Address CRUD Actions ────────────────────────────────────────────────

  const openAddAddress = () => {
    setNewLabel('')
    setNewFullAddress('')
    setNewLat(0)
    setNewLng(0)
    setIsAddingAddress(true)
  }

  const handleSaveAddress = async () => {
    if (!newLabel.trim() || !newFullAddress.trim()) {
      alert('Label dan alamat lengkap wajib diisi.')
      return
    }
    if (!session?.user?.id) return

    setIsSavingAddress(true)
    try {
      // Jika alamat pertama, otomatis jadikan default
      const isDefault = addresses.length === 0

      const { error } = await supabase.from('user_addresses').insert({
        user_id: session.user.id,
        label: newLabel,
        full_address: newFullAddress,
        latitude: newLat,
        longitude: newLng,
        is_default: isDefault
      })

      if (error) throw error
      await loadAddresses()
      setIsAddingAddress(false)
      setToast({ msg: 'Alamat berhasil ditambahkan!', type: 'success' })
    } catch (err: any) {
      alert(err.message || 'Gagal menambah alamat')
    } finally {
      setIsSavingAddress(false)
      setTimeout(() => setToast(null), 3000)
    }
  }

  const setAddressAsDefault = async (id: string) => {
    if (!session?.user?.id) return
    try {
      // Unset old defaults
      await supabase.from('user_addresses').update({ is_default: false }).eq('user_id', session.user.id)
      // Set new default
      await supabase.from('user_addresses').update({ is_default: true }).eq('id', id)
      await loadAddresses()
    } catch (err) {
      console.error(err)
    }
  }

  const deleteAddress = async (id: string) => {
    if (!confirm('Hapus alamat ini?')) return
    try {
      await supabase.from('user_addresses').delete().eq('id', id)
      await loadAddresses()
    } catch (err) {
      console.error(err)
    }
  }

  return {
    isLoading, isSaving, toast,
    register, handleSubmit, errors, isDirty, onSubmitProfil,
    
    // Alamat
    addresses, isAddingAddress, setIsAddingAddress, openAddAddress,
    handleSaveAddress, isSavingAddress,
    setAddressAsDefault, deleteAddress,
    
    // Map states
    newLabel, setNewLabel, newFullAddress, setNewFullAddress,
    newLat, newLng, handleMapChange,
    searchQuery, setSearchQuery, searchResults, isSearching,
    handleSearchLocation, handleSelectSearchResult, handleGetCurrentLocation
  }
}

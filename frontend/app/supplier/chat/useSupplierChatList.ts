'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface ChatRoomRow {
  id: string
  user_id: string
  store_id: string
  created_at: string
  customer_name?: string | null
  latestMessage?: string
  latestMessageTime?: string
  unreadCount?: number
}

// ── Hook ───────────────────────────────────────────────────────────────────────

export function useSupplierChatList() {
  const { session, loading: authLoading } = useAuth()
  const supplierId = session?.user?.id ?? ''

  const [storeId, setStoreId] = useState<string | null>(null)
  const [rooms, setRooms] = useState<ChatRoomRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!supplierId) return

    const load = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Step 1 — Find the store owned by this supplier
        const { data: storeData, error: storeErr } = await supabase
          .from('stores')
          .select('id')
          .eq('owner_id', supplierId)
          .limit(1)
          .single()

        if (storeErr || !storeData) {
          setError('Toko tidak ditemukan. Pastikan Anda sudah membuat toko.')
          setIsLoading(false)
          return
        }

        const foundStoreId = storeData.id
        setStoreId(foundStoreId)

        // Step 2 — Get all chat rooms for this store with chat_messages
        const { data: roomsData, error: roomsErr } = await supabase
          .from('chat_rooms')
          .select('id, user_id, store_id, created_at, chat_messages(message, created_at, sender_id, is_read)')
          .eq('store_id', foundStoreId)
          .order('created_at', { ascending: false })

        if (roomsErr) throw roomsErr

        // Step 3 — Try to enrich with customer display names from profiles
        // (uses the public profiles view/table if it exists; safe to fail)
        const enriched: ChatRoomRow[] = await Promise.all(
          (roomsData ?? []).map(async (room: any) => {
            try {
              const { data: profileData } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('id', room.user_id)
                .single()

              const messages = (room.chat_messages as any[]) || []
              messages.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
              const latestMsg = messages[0]

              const unreadCount = messages.filter(
                (m) => m.sender_id !== supplierId && m.is_read === false
              ).length

              return {
                ...room,
                customer_name: profileData?.full_name ?? null,
                latestMessage: latestMsg?.message,
                latestMessageTime: latestMsg?.created_at,
                unreadCount,
              }
            } catch {
              const messages = (room.chat_messages as any[]) || []
              messages.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
              const latestMsg = messages[0]

              const unreadCount = messages.filter(
                (m) => m.sender_id !== supplierId && m.is_read === false
              ).length

              return {
                ...room,
                customer_name: null,
                latestMessage: latestMsg?.message,
                latestMessageTime: latestMsg?.created_at,
                unreadCount,
              }
            }
          })
        )

        setRooms(enriched)
      } catch (err: any) {
        console.error('[SupplierChatList]', err)
        setError(err?.message ?? 'Gagal memuat daftar percakapan.')
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [supplierId])

  return { storeId, rooms, isLoading: authLoading || isLoading, error }
}

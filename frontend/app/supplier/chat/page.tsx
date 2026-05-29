'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { MessageCircle, Loader2, ChevronRight, AlertCircle, Store } from 'lucide-react'
import Link from 'next/link'

// ── Types ──────────────────────────────────────────────────────────────────────

interface ChatRoomRow {
  id: string
  user_id: string
  store_id: string
  created_at: string
  // Joined from profiles table (may not exist if no public profiles view)
  customer_name?: string | null
  latestMessage?: string
  latestMessageTime?: string
  unreadCount?: number
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function SupplierChatListPage() {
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

  // ── Loading ─────────────────────────────────────────────────────────────────

  if (authLoading || isLoading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
          <p className="text-gray-500 mt-1">Percakapan dari pelanggan toko Anda.</p>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse h-20" />
          ))}
        </div>
      </div>
    )
  }

  // ── Error ───────────────────────────────────────────────────────────────────

  if (error) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
        </div>
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      </div>
    )
  }

  // ── Main ────────────────────────────────────────────────────────────────────

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
        <p className="text-gray-500 mt-1">
          {rooms.length > 0
            ? `${rooms.length} percakapan aktif dari pelanggan Anda.`
            : 'Percakapan dari pelanggan toko Anda akan muncul di sini.'}
        </p>
      </div>

      {/* Empty state */}
      {rooms.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--green-mist)] flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-10 h-10 text-[var(--green-nature)]" />
          </div>
          <h3 className="font-bold text-gray-800 text-lg mb-2">Belum Ada Pesan</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">
            Saat pelanggan memulai chat dengan toko Anda, percakapan akan muncul di sini.
          </p>
        </div>
      )}

      {/* Room list */}
      {rooms.length > 0 && (
        <div className="space-y-2">
          {rooms.map((room) => {
            const displayName = room.customer_name
              ? room.customer_name
              : `Pelanggan ${room.user_id.slice(0, 8).toUpperCase()}`

            const initials = displayName
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase()

            let timeString = ''
            if (room.latestMessageTime) {
              const d = new Date(room.latestMessageTime)
              const today = new Date()
              if (d.toDateString() === today.toDateString()) {
                timeString = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
              } else {
                timeString = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
              }
            }

            return (
              <Link
                key={room.id}
                id={`supplier-chat-room-${room.id}`}
                href={`/supplier/chat/${room.id}`}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[var(--green-nature)] transition-all group relative"
              >
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-[var(--green-mist)] flex items-center justify-center shrink-0 text-[var(--green-deep)] font-bold text-sm">
                  {initials || <Store className="w-5 h-5" />}
                </div>

                {/* Center: Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 truncate">{displayName}</p>
                  <p className="text-sm text-gray-500 truncate mt-0.5">
                    {room.latestMessage || 'Klik untuk membuka percakapan'}
                  </p>
                </div>

                {/* Right: Time & Unread */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {timeString && (
                    <span className="text-xs text-gray-400 font-medium">{timeString}</span>
                  )}
                  {(room.unreadCount ?? 0) > 0 && (
                    <span className="bg-green-500 text-white text-xs font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                      {room.unreadCount}
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

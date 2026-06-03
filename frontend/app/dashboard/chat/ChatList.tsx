'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { MessageCircle, Loader2, ChevronRight, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface ChatRoom {
  id: string
  store_id: string
  created_at: string
  storeName: string | null   // resolved from stores table
  latestMessage?: string
  latestMessageTime?: string
  unreadCount?: number
}

export function ChatList({ activeRoomId }: { activeRoomId?: string }) {
  const { session, loading: authLoading } = useAuth()
  const currentUserId = session?.user?.id ?? ''

  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!currentUserId) return

    const fetchRooms = async () => {
      setIsLoading(true)
      setError(null)
      try {
        // Step 1 — Fetch chat rooms with chat_messages
        const { data: roomsData, error: roomsError } = await supabase
          .from('chat_rooms')
          .select('id, store_id, created_at, chat_messages(message, created_at, sender_id, is_read)')
          .eq('user_id', currentUserId)
          .order('created_at', { ascending: false })

        if (roomsError) throw roomsError

        const rawRooms = roomsData ?? []

        // Step 2 — Resolve store names directly from the stores table
        const storeIds = [...new Set(rawRooms.map((r: any) => r.store_id))]
        let storeNameMap: Record<string, string> = {}

        if (storeIds.length > 0) {
          const { data: storesData } = await supabase
            .from('stores')
            .select('id, store_name')
            .in('id', storeIds)

          if (storesData) {
            storeNameMap = Object.fromEntries(
              storesData.map((s: { id: string; store_name: string }) => [s.id, s.store_name])
            )
          }
        }

        // Merge store names and process messages into room objects
        setRooms(
          rawRooms.map((room: any) => {
            const messages = (room.chat_messages as any[]) || []
            // Sort messages to get the latest
            messages.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            const latestMsg = messages[0]
            
            // Calculate unread count (messages sent by the other party that are not read)
            const unreadCount = messages.filter(
              (m) => m.sender_id !== currentUserId && m.is_read === false
            ).length

            return {
              ...room,
              storeName: storeNameMap[room.store_id] ?? null,
              latestMessage: latestMsg?.message,
              latestMessageTime: latestMsg?.created_at,
              unreadCount,
            }
          })
        )
      } catch (err: any) {
        const msg = err?.message || err?.details || 'Gagal memuat daftar chat.'
        console.error('[ChatListPage] Error:', msg, err)
        setError(msg)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRooms()
  }, [currentUserId])

  if (authLoading || (isLoading && rooms.length === 0)) {
    return (
      <div className="flex flex-col gap-3">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Chat Saya</h1>
          <p className="text-gray-500 mt-1">Percakapan Anda dengan toko.</p>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="card p-4 skeleton h-20 animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 border-b border-gray-100 bg-white/95 backdrop-blur-md sticky top-0 z-10 flex items-center gap-3">
        <Link href="/dashboard" className="p-2 bg-slate-100 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 rounded-xl transition-colors shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Chat Saya</h1>
          <p className="text-gray-500 text-xs mt-1">Percakapan dengan pemasok</p>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 8.3 — Empty state */}
      {!error && rooms.length === 0 && (
        <div className="card p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--green-mist)] flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-10 h-10 text-[var(--green-nature)]" />
          </div>
          <h3 className="font-bold text-gray-800 text-lg mb-2">Belum Ada Percakapan</h3>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">
            Mulai chat dengan toko dari halaman produk menggunakan tombol <strong>Chat dengan Toko</strong>.
          </p>
          <Link href="/dashboard" className="btn btn-primary mt-6 inline-flex">
            Eksplor Produk
          </Link>
        </div>
      )}

      {/* 8.2 — Room list */}
      {rooms.length > 0 && (
        <div className="flex-1 overflow-y-auto">
          {rooms.map((room) => {
            const storeName = room.storeName ?? `Toko ${room.store_id.slice(0, 8).toUpperCase()}`
            const isActive = activeRoomId === room.id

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
                id={`chat-room-${room.id}`}
                href={`/dashboard/chat/${room.id}`}
                className={`flex items-center gap-3 p-4 border-b border-gray-50 transition-colors ${
                  isActive ? 'bg-emerald-50/60 relative' : 'hover:bg-gray-50'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
                )}
                
                {/* Left: Avatar with Status Dot */}
                <div className="relative w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 border border-emerald-50">
                  <span className="font-bold text-emerald-700">{storeName.charAt(0).toUpperCase()}</span>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                
                {/* Center: Name & Latest Message */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className={`font-bold truncate text-sm ${isActive ? 'text-emerald-900' : 'text-gray-900'}`}>
                      {storeName}
                    </p>
                    {timeString && (
                      <span className="text-[10px] text-gray-400 font-medium shrink-0 ml-2">{timeString}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className={`text-xs truncate ${isActive ? 'text-emerald-700/80 font-medium' : 'text-gray-500'}`}>
                      {room.latestMessage || 'Mulai percakapan...'}
                    </p>
                    {(room.unreadCount ?? 0) > 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center shrink-0 ml-2">
                        {room.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

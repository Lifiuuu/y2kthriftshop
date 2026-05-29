'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { ChatRoomClient } from '@/app/dashboard/chat/[roomId]/ChatRoomClient'
import { Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

/**
 * Supplier-side chat room page.
 *
 * Reuses <ChatRoomClient> — the same component used by buyers.
 * Since sender_id is always set to currentUserId at send time, the
 * bubble direction (right = mine / left = theirs) works correctly
 * from both the buyer and supplier perspective automatically.
 */
export default function SupplierChatRoomPage() {
  const params = useParams()
  const roomId = params.roomId as string

  const { session, loading } = useAuth()
  const currentUserId = session?.user?.id ?? ''

  // Try to resolve a display name for the customer in this room
  const [customerName, setCustomerName] = useState<string | null>(null)

  useEffect(() => {
    if (!roomId) return

    const fetchCustomer = async () => {
      try {
        // Get the buyer's user_id from the room
        const { data: room } = await supabase
          .from('chat_rooms')
          .select('user_id')
          .eq('id', roomId)
          .single()

        if (!room?.user_id) return

        // Try to get display name from profiles table
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', room.user_id)
          .single()

        if (profile?.full_name) {
          setCustomerName(profile.full_name)
        } else {
          setCustomerName(`Pelanggan ${room.user_id.slice(0, 8).toUpperCase()}`)
        }
      } catch {
        // Silently fail — ChatRoomClient will show a default label
      }
    }

    fetchCustomer()
  }, [roomId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--green-nature)]" />
      </div>
    )
  }

  if (!currentUserId) {
    return (
      <div className="max-w-md mx-auto mt-16 p-8 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">Sesi Tidak Ditemukan</h1>
        <p className="text-gray-500 mb-6 text-sm">Silakan login kembali untuk mengakses fitur chat.</p>
        <Link href="/" className="btn btn-primary">Kembali ke Beranda</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ChatRoomClient
        roomId={roomId}
        currentUserId={currentUserId}
        backHref="/supplier/chat"
        headerLabel={customerName ?? undefined}
      />
    </div>
  )
}

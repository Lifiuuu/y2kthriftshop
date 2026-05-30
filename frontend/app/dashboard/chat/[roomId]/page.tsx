'use client'

export const dynamic = 'force-dynamic'

import { useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { ChatRoomClient } from './ChatRoomClient'
import { Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function ChatRoomPage() {
  // 2.3 — Extract roomId from params
  const params = useParams()
  const roomId = params.roomId as string

  // 2.3 — Get currentUserId from auth context
  const { session, loading } = useAuth()
  const currentUserId = session?.user?.id ?? ''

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
        <Link href="/" className="btn btn-primary">
          Kembali ke Beranda
        </Link>
      </div>
    )
  }

  // 2.4 — Render ChatRoomClient with roomId and currentUserId
  return (
    <div className="h-full flex flex-col">
      <ChatRoomClient roomId={roomId} currentUserId={currentUserId} />
    </div>
  )
}

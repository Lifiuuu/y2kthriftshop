'use client'

export const dynamic = 'force-dynamic'

import { MessageCircle, ChevronRight, AlertCircle, Store } from 'lucide-react'
import Link from 'next/link'
import { useSupplierChatList } from './useSupplierChatList'

// ── Page ───────────────────────────────────────────────────────────────────────

export default function SupplierChatListPage() {
  const { rooms, isLoading, error } = useSupplierChatList()

  // ── Loading ─────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link href="/supplier" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
            <p className="text-gray-500 mt-1">Percakapan dari pelanggan toko Anda.</p>
          </div>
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
        <div className="mb-6 flex items-center gap-4">
          <Link href="/supplier" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
          </div>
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
      <div className="mb-6 flex items-center gap-4">
        <Link href="/supplier" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pesan Masuk</h1>
          <p className="text-gray-500 mt-1">
            {rooms.length > 0
              ? `${rooms.length} percakapan aktif dari pelanggan Anda.`
              : 'Percakapan dari pelanggan toko Anda akan muncul di sini.'}
          </p>
        </div>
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
                className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(10,77,38,0.08)] hover:border-emerald-200 transition-all group relative overflow-hidden"
              >
                {/* Avatar with Presence Dot */}
                <div className="relative shrink-0">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center text-emerald-800 font-black text-lg shadow-inner">
                    {initials || <Store className="w-6 h-6" />}
                  </div>
                  <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${(room.unreadCount ?? 0) > 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                </div>

                {/* Center: Info */}
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className="font-bold text-slate-800 text-lg truncate">{displayName}</p>
                    {timeString && (
                      <span className="text-xs font-bold text-slate-400 shrink-0 ml-2">{timeString}</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate font-medium">
                    {room.latestMessage || 'Klik untuk membuka percakapan'}
                  </p>
                </div>

                {/* Right: Unread */}
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {(room.unreadCount ?? 0) > 0 && (
                    <span className="bg-amber-500 text-white text-xs font-black rounded-full h-6 min-w-[24px] px-2 flex items-center justify-center shadow-md shadow-amber-500/20 mb-1">
                      {room.unreadCount}
                    </span>
                  )}
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors group-hover:translate-x-1" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

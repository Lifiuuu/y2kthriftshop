'use client'

import { useParams, usePathname } from 'next/navigation'
import { ChatList } from './ChatList'

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const params = useParams()
  const pathname = usePathname()
  const roomId = params.roomId as string | undefined

  // Jika URL persis /dashboard/chat, berarti ini adalah halaman utama daftar chat
  const isRootChatList = pathname === '/dashboard/chat'

  return (
    <div className="flex h-[calc(100vh-120px)] max-h-[850px] bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden mt-2">
      {/* ── Left Pane (Chat List) ── */}
      {/* On mobile: Hidden if inside a room. On desktop: always flex */}
      <div 
        className={`w-full md:w-80 lg:w-[380px] border-r border-gray-100 flex-col bg-gray-50/50 
        ${roomId ? 'hidden md:flex' : 'flex'}`}
      >
        <ChatList activeRoomId={roomId} />
      </div>

      {/* ── Right Pane (Chat Room or Empty State) ── */}
      {/* On mobile: Hidden if on the root chat list page. On desktop: always flex */}
      <div 
        className={`flex-1 flex-col bg-white
        ${isRootChatList ? 'hidden md:flex' : 'flex'}`}
      >
        {children}
      </div>
    </div>
  )
}

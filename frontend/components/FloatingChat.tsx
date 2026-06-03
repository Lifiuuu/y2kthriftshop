'use client'

import { useState, useEffect, useRef } from 'react'
import { MessageCircle, X, Search, ChevronDown, Maximize2, MoreHorizontal, Loader2, Send } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

interface FloatingChatProps {
  isOpen: boolean
  onToggle: () => void
}

interface ChatMessage {
  id?: string
  sender_id: string
  message: string
  created_at: string
  is_read: boolean
}

interface ChatRoomItem {
  id: string
  name: string
  avatar: string
  latestMessage: string
  date: string
  timestamp: number
  unreadCount: number
  messages: ChatMessage[]
}

export function FloatingChat({ isOpen, onToggle }: FloatingChatProps) {
  const { session, profile } = useAuth()
  const userId = session?.user?.id
  const role = profile?.role // 'customer' | 'supplier'

  const [chatRooms, setChatRooms] = useState<ChatRoomItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeChat, setActiveChat] = useState<ChatRoomItem | null>(null)
  
  const [inputText, setInputText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen || !userId || !role) return

    const loadChats = async () => {
      setIsLoading(true)
      try {
        if (role === 'customer') {
          // Fetch customer chats
          const { data: roomsData } = await supabase
            .from('chat_rooms')
            .select('id, store_id, created_at, chat_messages(id, message, created_at, sender_id, is_read)')
            .eq('user_id', userId)

          const rawRooms = roomsData ?? []
          const storeIds = [...new Set(rawRooms.map((r: any) => r.store_id))]
          
          let storeNameMap: Record<string, string> = {}
          if (storeIds.length > 0) {
            const { data: stores } = await supabase.from('stores').select('id, store_name').in('id', storeIds)
            if (stores) {
              storeNameMap = Object.fromEntries(stores.map((s: any) => [s.id, s.store_name]))
            }
          }

          const parsed: ChatRoomItem[] = rawRooms.map((room: any) => {
            const msgs = (room.chat_messages as any[]) || []
            msgs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // sort oldest to newest for chat view
            const latest = msgs.length > 0 ? msgs[msgs.length - 1] : null
            const name = storeNameMap[room.store_id] || 'Toko'
            
            return {
              id: room.id,
              name,
              avatar: name.substring(0, 2).toUpperCase(),
              latestMessage: latest?.message || 'Mulai percakapan',
              timestamp: latest ? new Date(latest.created_at).getTime() : new Date(room.created_at).getTime(),
              date: latest ? format(new Date(latest.created_at), 'dd/MM', { locale: idLocale }) : '',
              unreadCount: msgs.filter(m => m.sender_id !== userId && !m.is_read).length,
              messages: msgs
            }
          })
          
          parsed.sort((a, b) => b.timestamp - a.timestamp)
          setChatRooms(parsed)

        } else if (role === 'supplier') {
          // Fetch supplier chats
          const { data: storeData } = await supabase.from('stores').select('id').eq('owner_id', userId).single()
          if (!storeData) return
          
          const { data: roomsData } = await supabase
            .from('chat_rooms')
            .select('id, user_id, store_id, created_at, chat_messages(id, message, created_at, sender_id, is_read)')
            .eq('store_id', storeData.id)

          const rawRooms = roomsData ?? []
          const userIds = [...new Set(rawRooms.map((r: any) => r.user_id))]
          
          let userNameMap: Record<string, string> = {}
          if (userIds.length > 0) {
            const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', userIds)
            if (profiles) {
              userNameMap = Object.fromEntries(profiles.map((p: any) => [p.id, p.full_name]))
            }
          }

          const parsed: ChatRoomItem[] = rawRooms.map((room: any) => {
            const msgs = (room.chat_messages as any[]) || []
            msgs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // sort oldest to newest
            const latest = msgs.length > 0 ? msgs[msgs.length - 1] : null
            const name = userNameMap[room.user_id] || 'Pelanggan'
            
            return {
              id: room.id,
              name,
              avatar: name.substring(0, 2).toUpperCase(),
              latestMessage: latest?.message || 'Mulai percakapan',
              timestamp: latest ? new Date(latest.created_at).getTime() : new Date(room.created_at).getTime(),
              date: latest ? format(new Date(latest.created_at), 'dd/MM', { locale: idLocale }) : '',
              unreadCount: msgs.filter(m => m.sender_id !== userId && !m.is_read).length,
              messages: msgs
            }
          })
          
          parsed.sort((a, b) => b.timestamp - a.timestamp)
          setChatRooms(parsed)
        }
      } catch (err) {
        console.error('Failed to load floating chat', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadChats()
  }, [isOpen, userId, role])

  // Scroll to bottom when activeChat changes or new messages arrive
  useEffect(() => {
    if (activeChat) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      
      // Mark as read if any unread
      if (activeChat.unreadCount > 0) {
        supabase.from('chat_messages')
          .update({ is_read: true })
          .eq('room_id', activeChat.id)
          .neq('sender_id', userId)
          .eq('is_read', false)
          .then(() => {
             // update local state
             setChatRooms(prev => prev.map(r => 
               r.id === activeChat.id ? { ...r, unreadCount: 0 } : r
             ))
          })
      }
    }
  }, [activeChat?.id, activeChat?.messages.length])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !activeChat || !userId || isSending) return

    const tempId = `temp-${Date.now()}`
    const newMessage: ChatMessage = {
      id: tempId,
      sender_id: userId,
      message: inputText.trim(),
      created_at: new Date().toISOString(),
      is_read: false
    }

    // Optimistic update
    const updatedActiveChat = {
      ...activeChat,
      messages: [...activeChat.messages, newMessage],
      latestMessage: newMessage.message,
      timestamp: Date.now()
    }
    
    setActiveChat(updatedActiveChat)
    setChatRooms(prev => {
      const filtered = prev.filter(r => r.id !== activeChat.id)
      return [updatedActiveChat, ...filtered]
    })
    
    setInputText('')
    setIsSending(true)

    try {
      await supabase.from('chat_messages').insert({
        room_id: activeChat.id,
        sender_id: userId,
        message: newMessage.message
      })
    } catch (err) {
      console.error('Failed to send message', err)
      // Rollback could be implemented here
    } finally {
      setIsSending(false)
    }
  }

  const filteredChats = chatRooms.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  const chatUrl = role === 'supplier' ? '/supplier/chat' : '/dashboard/chat'

  return (
    <div
      id="floating-chat-widget"
      className="fixed bottom-0 right-16 z-[1001] flex flex-col items-end"
      style={{ pointerEvents: 'none' }}
    >
      {/* Chat Panel */}
      {isOpen && (
        <div
          className="w-[720px] h-[520px] bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.1)] rounded-t-lg overflow-hidden animate-[slideUp_0.2s_ease-out] flex flex-col border border-slate-200"
          style={{ pointerEvents: 'auto' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-emerald-600">Chat</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Link href={chatUrl} onClick={onToggle} className="p-1.5 hover:bg-slate-100 hover:text-slate-600 rounded-md transition-colors" title="Buka Halaman Penuh">
                <Maximize2 className="w-4 h-4" />
              </Link>
              <button
                onClick={onToggle}
                className="p-1.5 hover:bg-slate-100 hover:text-slate-600 rounded-md transition-colors"
                title="Tutup Chat"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Left Sidebar - Chat List */}
            <div className="w-[260px] border-r border-slate-200 flex flex-col bg-white shrink-0">
              <div className="p-3 border-b border-slate-100 flex items-center gap-2">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Cari nama" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                  />
                </div>
                <button className="flex items-center gap-1 text-xs text-slate-600 font-medium whitespace-nowrap px-1 hover:text-emerald-600">
                  Semua <ChevronDown className="w-3 h-3" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                {isLoading && chatRooms.length === 0 ? (
                  <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-emerald-500" /></div>
                ) : filteredChats.length > 0 ? (
                  filteredChats.map((chat) => (
                    <button 
                      key={chat.id} 
                      onClick={() => setActiveChat(chat)} 
                      className={`w-full text-left flex items-start gap-3 p-3 cursor-pointer border-b border-slate-50 transition-colors group ${activeChat?.id === chat.id ? 'bg-emerald-50/50 relative' : 'hover:bg-slate-50'}`}
                    >
                      {activeChat?.id === chat.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />}
                      <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shrink-0 relative">
                        {chat.avatar}
                        {chat.unreadCount > 0 && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-0.5">
                          <span className={`text-sm truncate pr-2 ${chat.unreadCount > 0 ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'}`}>{chat.name}</span>
                          <span className="text-[10px] text-slate-400 shrink-0">{chat.date}</span>
                        </div>
                        <p className={`text-xs truncate ${chat.unreadCount > 0 ? 'font-bold text-slate-800' : 'text-slate-500'}`}>{chat.latestMessage}</p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Tidak ada percakapan.
                  </div>
                )}
              </div>
            </div>

            {/* Right Area - Chat Detail / Empty State */}
            <div className="flex-1 bg-slate-50/50 flex flex-col relative min-w-0">
              {activeChat ? (
                <>
                  {/* Chat Header */}
                  <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                        {activeChat.avatar}
                      </div>
                      <span className="font-bold text-slate-800 text-sm">{activeChat.name}</span>
                    </div>
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"><MoreHorizontal className="w-5 h-5" /></button>
                  </div>
                  
                  {/* Messages Area */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {activeChat.messages.length === 0 ? (
                      <div className="text-center text-slate-400 text-xs py-10">Belum ada pesan. Mulai sapa sekarang!</div>
                    ) : (
                      activeChat.messages.map((msg, idx) => {
                        const isMe = msg.sender_id === userId
                        return (
                          <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                              isMe ? 'bg-emerald-100 text-emerald-900 rounded-tr-sm' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm shadow-sm'
                            }`}>
                              <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                              <div className={`text-[9px] mt-1 text-right ${isMe ? 'text-emerald-700/70' : 'text-slate-400'}`}>
                                {format(new Date(msg.created_at), 'HH:mm', { locale: idLocale })}
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-3 bg-white border-t border-slate-100 shrink-0">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input 
                        type="text" 
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Tulis pesan..." 
                        className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                      />
                      <button 
                        type="submit" 
                        disabled={!inputText.trim() || isSending}
                        className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-colors shrink-0"
                      >
                        <Send className="w-4 h-4 ml-0.5" />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-40 h-32 mx-auto mb-6 relative">
                    {/* Laptop Illustration */}
                    <div className="w-32 h-20 bg-slate-200 rounded-t-lg mx-auto relative border-4 border-slate-300">
                      <div className="absolute inset-0 bg-white flex flex-col justify-center items-center">
                         <div className="w-16 h-3 bg-emerald-500 rounded mb-2"></div>
                         <div className="w-20 h-2 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                    <div className="w-40 h-3 bg-slate-300 rounded-b-lg rounded-t-sm mx-auto shadow-md"></div>
                    {/* Chat bubble badge */}
                    <div className="absolute bottom-2 right-2 w-12 h-8 bg-amber-500 rounded-lg rounded-bl-none flex items-center justify-center gap-1 shadow-lg transform rotate-[-5deg]">
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Selamat Datang di Chat AgriDirect</h3>
                  <p className="text-sm text-slate-500">
                    Milih kontak di sebelah kiri untuk mulai obrolan.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Trigger Button - Only visible when closed */}
      {!isOpen && (
        <button
          id="floating-chat-btn"
          onClick={onToggle}
          aria-label="Buka chat"
          style={{ pointerEvents: 'auto' }}
          className="w-16 h-12 mb-6 mr-[-24px] bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full rounded-br-md shadow-lg flex items-center justify-center gap-2 hover:from-emerald-600 hover:to-emerald-700 transition-all hover:-translate-y-1 group"
        >
          <MessageCircle className="w-6 h-6 text-white" />
          <span className="font-bold text-white text-sm hidden group-hover:block transition-all">Chat</span>
        </button>
      )}
    </div>
  )
}

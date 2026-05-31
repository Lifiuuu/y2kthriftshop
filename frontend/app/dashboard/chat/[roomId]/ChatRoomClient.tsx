'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { ArrowLeft, Send, MessageCircle, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

// ── Types ──────────────────────────────────────────────────────────────────────

interface Message {
  id: string
  room_id: string
  sender_id: string
  message: string
  created_at: string
}

interface ChatRoomInfo {
  store_id: string
  store_name: string | null
}

interface ChatRoomClientProps {
  roomId: string
  currentUserId: string
  /** Override the back-arrow destination (default: /dashboard/chat) */
  backHref?: string
  /** Override the header title (default: derived from store_id) */
  headerLabel?: string
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatTime(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    return ''
  }
}

// ── Component ──────────────────────────────────────────────────────────────────

export function ChatRoomClient({ roomId, currentUserId, backHref = '/dashboard/chat', headerLabel }: ChatRoomClientProps) {
  // 3.4 — State
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)
  const [roomInfo, setRoomInfo] = useState<ChatRoomInfo | null>(null)

  // 5.1 — Ref for auto-scroll
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // ── Initial Fetch + Realtime Subscription ─────────────────────────────────

  useEffect(() => {
    if (!roomId) return

    let cancelled = false

    // ── 4.1 Subscribe FIRST (synchronously), before any await ─────────────
    // Supabase requires .on() to be chained BEFORE .subscribe().
    // Doing this synchronously prevents the "cannot add postgres_changes
    // callbacks after subscribe()" error in React Strict Mode.
    const channel = supabase
      .channel(`chat-room-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload: { new: Record<string, unknown> }) => {
          const newMsg = payload.new as unknown as Message
          // 4.2 & 4.3 — Append only if not duplicate
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev
            return [...prev, newMsg]
          })
        }
      )
      .subscribe()

    // ── 3.5 Fetch initial data (async, after subscription is live) ─────────
    const fetchInitial = async () => {
      setIsLoading(true)
      setFetchError(null)

      try {
        // Fetch room info
        const { data: roomData, error: roomError } = await supabase
          .from('chat_rooms')
          .select('store_id')
          .eq('id', roomId)
          .single()

        if (roomError) throw roomError

        // Resolve store name directly (avoids PostgREST FK join requirement)
        let storeName: string | null = null
        if (roomData?.store_id) {
          const { data: storeData } = await supabase
            .from('stores')
            .select('store_name')
            .eq('id', roomData.store_id)
            .single()
          storeName = storeData?.store_name ?? null
        }

        if (!cancelled) setRoomInfo({ store_id: roomData?.store_id ?? '', store_name: storeName })

        // 3.5 & 3.6 — Fetch all messages ordered ascending
        const { data: msgs, error: msgsError } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('room_id', roomId)
          .order('created_at', { ascending: true })

        if (msgsError) throw msgsError
        if (!cancelled) setMessages(msgs ?? [])
      } catch (err: any) {
        // 3.7 — Handle fetch error
        console.error('[ChatRoomClient] Fetch error:', err)
        if (!cancelled) setFetchError(err?.message ?? 'Gagal memuat pesan. Silakan refresh halaman.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchInitial()

    // 4.4 — Cleanup: unsubscribe channel and cancel pending state updates
    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [roomId])

  // 5.1 — Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Mark messages as read when opened
  useEffect(() => {
    if (!roomId || !currentUserId) return

    const markAsRead = async () => {
      try {
        await supabase
          .from('chat_messages')
          .update({ is_read: true })
          .eq('room_id', roomId)
          .neq('sender_id', currentUserId)
          .eq('is_read', false)
      } catch (err) {
        console.error('Failed to mark messages as read:', err)
      }
    }

    markAsRead()
  }, [roomId, currentUserId])

  // ── Send Message ──────────────────────────────────────────────────────────

  const sendMessage = useCallback(async () => {
    // 5.4 — Don't send if empty
    const trimmed = inputText.trim()
    if (!trimmed) return

    setIsSending(true)
    setSendError(null)

    try {
      // 5.2 — Insert new message
      const { data: inserted, error } = await supabase
        .from('chat_messages')
        .insert({
          room_id: roomId,
          sender_id: currentUserId,
          message: trimmed,
        })
        .select()
        .single()

      if (error) throw error

      // 5.3 — Clear input after success, append message immediately (avoid waiting for Realtime)
      setInputText('')
      if (inserted) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === inserted.id)) return prev
          return [...prev, inserted as Message]
        })
      }
    } catch (err: any) {
      // 5.5 — Show error, DON'T clear input
      console.error('[ChatRoomClient] Send error:', err)
      setSendError(err?.message ?? 'Gagal mengirim pesan. Silakan coba lagi.')
    } finally {
      setIsSending(false)
    }
  }, [inputText, roomId, currentUserId])

  // 5.6 — Support Enter key (Shift+Enter = new line)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const storeName = headerLabel
    ?? roomInfo?.store_name
    ?? (roomInfo?.store_id
      ? `Toko ${roomInfo.store_id.slice(0, 8).toUpperCase()}`
      : 'Ruang Chat')

  return (
    <div className="flex flex-col h-full bg-white">

      {/* ── 6.1 HEADER ──────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between gap-4 px-6 py-5 bg-white/80 backdrop-blur-2xl border-b border-slate-100 shrink-0 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href={backHref}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-50 border border-slate-100 hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 transition-colors"
            aria-label="Kembali ke daftar chat"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center shadow-inner">
                <span className="font-black text-xl text-emerald-800">{storeName.charAt(0).toUpperCase()}</span>
              </div>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"></span>
            </div>
            <div>
              <p className="font-black text-lg text-slate-800 leading-tight tracking-tight">{storeName}</p>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mt-0.5">Online</p>
            </div>
          </div>
        </div>
      </header>

      {/* ── 6.1 BODY ────────────────────────────────────────────────────── */}
      <div
        id="chat-messages-body"
        className="flex-1 overflow-y-auto px-4 py-4 space-y-2 bg-gray-50"
      >
        {/* 3.7 — Fetch error */}
        {fetchError && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{fetchError}</span>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="flex flex-col gap-3 pt-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}
              >
                <div className="h-10 w-40 rounded-2xl bg-gray-200 animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {/* 6.6 — Empty state */}
        {!isLoading && !fetchError && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full pt-16 pb-8 text-center">
            <div className="w-20 h-20 rounded-full bg-[var(--green-mist)] flex items-center justify-center mb-4">
              <MessageCircle className="w-10 h-10 text-[var(--green-nature)]" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg">Mulai Percakapan!</h3>
            <p className="text-gray-500 text-sm mt-1 max-w-xs">
              Tanyakan tentang produk, ketersediaan stok, atau negosiasi harga langsung dengan toko.
            </p>
          </div>
        )}

        {/* Messages */}
        {!isLoading &&
          messages.map((msg) => {
            const isOwn = msg.sender_id === currentUserId
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] px-5 py-3 rounded-2xl shadow-sm ${
                    isOwn
                      ? // 6.3 — Right bubble (own message)
                        'bg-gradient-to-br from-emerald-600 to-emerald-500 text-white rounded-br-sm'
                      : // 6.4 — Left bubble (other)
                        'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                    {msg.message}
                  </p>
                  {/* 6.5 — Timestamp */}
                  <p
                    className={`text-[10px] mt-1.5 font-medium ${
                      isOwn ? 'text-emerald-100 text-right' : 'text-gray-400'
                    }`}
                  >
                    {formatTime(msg.created_at)}
                  </p>
                </div>
              </div>
            )
          })}

        {/* 5.1 — Auto-scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* ── 6.1 FOOTER ──────────────────────────────────────────────────── */}
      <footer className="shrink-0 bg-transparent px-4 py-4 md:px-6 md:py-6">
        {/* 5.5 — Send error */}
        {sendError && (
          <div className="flex items-center gap-2 text-red-600 text-xs mb-3 bg-red-50 p-2 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{sendError}</span>
          </div>
        )}

        <div className="flex items-end gap-3 relative max-w-4xl mx-auto">
          {/* Text input Capsule */}
          <textarea
            ref={inputRef}
            id="chat-input"
            rows={1}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ketik pesan..."
            disabled={isSending}
            className="flex-1 resize-none rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] px-6 py-4 pr-16 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-400 transition-all disabled:opacity-60 overflow-hidden font-medium"
            style={{ minHeight: '56px', maxHeight: '150px' }}
          />

          {/* Floating Send button inside capsule */}
          <button
            id="chat-send-btn"
            onClick={sendMessage}
            disabled={isSending || !inputText.trim()}
            aria-label="Kirim pesan"
            className="absolute right-2 bottom-2 flex items-center justify-center w-10 h-10 rounded-2xl bg-[var(--green-nature)] text-white hover:bg-[#11733a] active:scale-90 transition-all disabled:opacity-0 disabled:scale-75 shadow-lg shadow-green-900/20"
          >
            {isSending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-4 h-4 ml-0.5" />
            )}
          </button>
        </div>
      </footer>
    </div>
  )
}

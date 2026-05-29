'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface ChatButtonProps {
  storeId: string
  userId: string
  /** 'default' = full pill button, 'compact' = icon+label small, 'icon' = icon only */
  variant?: 'default' | 'compact' | 'icon'
  className?: string
}

export function ChatButton({ storeId, userId, variant = 'default', className }: ChatButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleStartChat = async (e: React.MouseEvent) => {
    // Prevent bubbling to parent link/card
    e.preventDefault()
    e.stopPropagation()

    if (!userId) {
      setError('Login dulu ya.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Check for existing room
      const { data: existing, error: selErr } = await supabase
        .from('chat_rooms')
        .select('id')
        .eq('user_id', userId)
        .eq('store_id', storeId)
        .limit(1)

      if (selErr) throw selErr

      let roomId: string

      if (existing && existing.length > 0) {
        roomId = existing[0].id
      } else {
        const { data: created, error: insErr } = await supabase
          .from('chat_rooms')
          .insert({ user_id: userId, store_id: storeId })
          .select('id')
          .single()

        if (insErr) throw insErr
        roomId = created.id
      }

      router.push(`/dashboard/chat/${roomId}`)
    } catch (err: any) {
      console.error('[ChatButton]', err)
      setError('Gagal membuka chat.')
      setLoading(false)
    }
  }

  // ── Variant: compact ─────────────────────────────────────────────────────
  if (variant === 'compact') {
    return (
      <button
        id={`chat-btn-${storeId}`}
        onClick={handleStartChat}
        disabled={loading}
        title="Chat dengan Toko"
        className={
          className ??
          'flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--green-nature)] text-[var(--green-nature)] text-xs font-semibold hover:bg-[var(--green-mist)] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white'
        }
      >
        {loading ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <MessageCircle className="w-3 h-3" />
        )}
        Chat
      </button>
    )
  }

  // ── Variant: icon ─────────────────────────────────────────────────────────
  if (variant === 'icon') {
    return (
      <button
        id={`chat-btn-${storeId}`}
        onClick={handleStartChat}
        disabled={loading}
        title="Chat dengan Toko"
        aria-label="Chat dengan Toko"
        className={
          className ??
          'flex items-center justify-center w-8 h-8 rounded-full border border-[var(--green-nature)] text-[var(--green-nature)] hover:bg-[var(--green-mist)] active:scale-95 transition-all disabled:opacity-50 bg-white'
        }
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <MessageCircle className="w-3.5 h-3.5" />
        )}
      </button>
    )
  }

  // ── Variant: default (full pill) ──────────────────────────────────────────
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        id={`chat-btn-${storeId}`}
        onClick={handleStartChat}
        disabled={loading}
        className={
          className ??
          'flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--green-nature)] text-[var(--green-nature)] text-sm font-semibold hover:bg-[var(--green-mist)] active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed bg-white'
        }
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <MessageCircle className="w-4 h-4" />
        )}
        {loading ? 'Membuka...' : 'Chat Toko'}
      </button>

      {error && <p className="text-[10px] text-red-500">{error}</p>}
    </div>
  )
}

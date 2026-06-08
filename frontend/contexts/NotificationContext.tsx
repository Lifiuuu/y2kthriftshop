'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { api, AppNotification } from '@/lib/api'
import { useAuth } from './AuthContext'

interface NotificationContextType {
  notifications: AppNotification[]
  unreadCount: number
  markAsRead: (id: string) => Promise<void>
  markAllAsRead: () => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | null>(null)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth()
  const [notifications, setNotifications] = useState<AppNotification[]>([])

  useEffect(() => {
    if (!profile) return

    // Initial fetch
    const fetchNotifs = async () => {
      try {
        const res = await api.notifications.list()
        setNotifications(res.notifications || [])
      } catch (err: any) {
        // Silently ignore 401 (unauthorized) and network errors (TypeError: Failed to fetch)
        // so we don't trigger the Next.js Error Overlay during server restarts/hiccups.
        if (err.status !== 401 && err.name !== 'TypeError') {
          console.warn('[Notifications] Failed to fetch:', err.message)
        }
      }
    }

    fetchNotifs()

    // Poll every 15 seconds instead of 5 to reduce server load
    const interval = setInterval(fetchNotifs, 15000)

    return () => clearInterval(interval)
  }, [profile])

  const unreadCount = notifications.filter(n => !n.is_read).length

  const markAsRead = async (id: string) => {
    try {
      await api.notifications.markRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch (err) {
      console.error(err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.notifications.markAllRead()
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used within NotificationProvider')
  return context
}

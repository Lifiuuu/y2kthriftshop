'use client'

import { useState } from 'react'
import { useNotifications } from '@/contexts/NotificationContext'
import { Bell, Check, Loader2 } from 'lucide-react'

export function NotificationDropdown() {
  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const [isMarking, setIsMarking] = useState(false)

  const handleMarkAll = async () => {
    setIsMarking(true)
    await markAllAsRead()
    setIsMarking(false)
  }

  const handleItemClick = (id: string, isRead: boolean) => {
    if (!isRead) {
      markAsRead(id)
    }
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-500 relative hover:text-[var(--green-nature)] transition-colors p-2"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900">Notifikasi</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={handleMarkAll} 
                  disabled={isMarking}
                  className="text-xs text-[var(--green-nature)] hover:underline flex items-center gap-1 font-medium"
                >
                  {isMarking ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                  Tandai Dibaca
                </button>
              )}
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-gray-500 text-sm">
                  Belum ada notifikasi
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {notifications.slice(0, 20).map(notif => (
                    <button 
                      key={notif.id}
                      onClick={() => handleItemClick(notif.id, notif.is_read)}
                      className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${!notif.is_read ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="flex gap-3">
                        <div className="mt-1">
                          {!notif.is_read && <div className="w-2 h-2 rounded-full bg-blue-500"></div>}
                        </div>
                        <div>
                          <p className={`text-sm ${!notif.is_read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                            {notif.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notif.created_at).toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

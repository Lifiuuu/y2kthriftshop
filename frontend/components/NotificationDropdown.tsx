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
        className="relative p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center rounded-full shadow-md border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-slate-900/10 backdrop-blur-[2px] transition-all" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 sm:-right-2 mt-4 w-[calc(100vw-2rem)] sm:w-96 glass-panel bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.1)] border border-gray-100 z-50 overflow-hidden transform origin-top-right transition-all">
            <div className="p-5 border-b border-gray-100/50 flex justify-between items-center bg-gray-50/30">
              <h3 className="font-black text-slate-900 text-lg">Notifikasi</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAll}
                  disabled={isMarking}
                  className="text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 font-bold"
                >
                  {isMarking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Tandai Dibaca
                </button>
              )}
            </div>

            <div className="max-h-[28rem] overflow-y-auto hide-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-400 font-medium">
                  Belum ada notifikasi
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {notifications.slice(0, 20).map(notif => (
                    <button
                      key={notif.id}
                      onClick={() => handleItemClick(notif.id, notif.is_read)}
                      className={`w-full text-left p-5 hover:bg-emerald-50/50 transition-colors ${!notif.is_read ? 'bg-emerald-50/30' : ''}`}
                    >
                      <div className="flex gap-4">
                        <div className="mt-1.5 shrink-0">
                          {!notif.is_read ? (
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                          ) : (
                            <div className="w-2.5 h-2.5 rounded-full bg-transparent border-2 border-gray-200"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm leading-relaxed ${!notif.is_read ? 'font-bold text-slate-900' : 'text-slate-600 font-medium'}`}>
                            {notif.message}
                          </p>
                          <p className="text-xs text-slate-400 mt-2 font-medium">
                            {new Date(notif.created_at).toLocaleString('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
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

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Notification, NotificationType } from '../types'
import { generateId } from '../utils/format'

interface ToastContextValue {
  notifications: Notification[]
  showToast: (message: string, type?: NotificationType) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const removeToast = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: NotificationType = 'success') => {
      const id = generateId('toast')
      setNotifications((prev) => [...prev, { id, message, type }])
      // hide automatically after 3.5 seconds
      setTimeout(() => removeToast(id), 3500)
    },
    [removeToast],
  )

  const value = useMemo(
    () => ({ notifications, showToast, removeToast }),
    [notifications, showToast, removeToast],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

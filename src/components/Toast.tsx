import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import type { NotificationType } from '../types'

const styles: Record<NotificationType, string> = {
  success: 'border-emerald-200 text-emerald-800',
  error: 'border-red-200 text-red-800',
  info: 'border-sky-200 text-sky-800',
}

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

// Shows all current notifications in the top-right corner.
function Toast() {
  const { notifications, removeToast } = useToast()

  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      {notifications.map((n) => {
        const Icon = icons[n.type]
        return (
          <div
            key={n.id}
            role="status"
            className={`animate-slide-in pointer-events-auto flex items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lift ${styles[n.type]}`}
          >
            <Icon size={20} className="mt-0.5 shrink-0" />
            <p className="flex-1 text-sm font-medium">{n.message}</p>
            <button
              onClick={() => removeToast(n.id)}
              aria-label="Dismiss notification"
              className="text-muted transition hover:text-ink"
            >
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default Toast

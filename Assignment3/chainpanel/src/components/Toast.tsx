import { useToastStore } from '@/hooks/store'
import { Toast as ToastType } from '@/types'

const ICONS: Record<ToastType['type'], string> = {
  success: '✓',
  error: '✕',
  pending: '◌',
  info: 'ℹ',
}

const COLORS: Record<ToastType['type'], string> = {
  success: 'border-emerald-500/50 bg-emerald-950/80',
  error: 'border-red-500/50 bg-red-950/80',
  pending: 'border-amber-500/50 bg-amber-950/80',
  info: 'border-sky-500/50 bg-sky-950/80',
}

const ICON_COLORS: Record<ToastType['type'], string> = {
  success: 'text-emerald-400',
  error: 'text-red-400',
  pending: 'text-amber-400 animate-spin-slow',
  info: 'text-sky-400',
}

const ToastItem = ({ toast }: { toast: ToastType }) => {
  const { removeToast } = useToastStore()
  return (
    <div
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 backdrop-blur-sm shadow-xl animate-slide-up font-body ${COLORS[toast.type]}`}
      style={{ minWidth: '280px', maxWidth: '380px' }}
    >
      <span className={`mt-0.5 text-sm font-bold ${ICON_COLORS[toast.type]}`}>
        {ICONS[toast.type]}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white leading-tight">{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-white/60 mt-0.5 truncate">{toast.message}</p>
        )}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="text-white/30 hover:text-white/70 transition-colors text-sm ml-1 flex-shrink-0"
      >
        ✕
      </button>
    </div>
  )
}

export const ToastContainer = () => {
  const { toasts } = useToastStore()
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} />
        </div>
      ))}
    </div>
  )
}

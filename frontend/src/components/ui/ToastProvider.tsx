import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import './toast.css'

const TOAST_DURATION_MS = 4200
const TOAST_EXIT_MS = 280

type ToastVariant = 'success' | 'error' | 'info'

type ToastItem = {
  id: number
  variant: ToastVariant
  title: string
  message?: string
  leaving: boolean
}

type ToastOptions = {
  /** Secondary line under the title */
  message?: string
}

type ToastApi = {
  success: (title: string, options?: ToastOptions) => void
  error: (title: string, options?: ToastOptions) => void
  info: (title: string, options?: ToastOptions) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const idRef = useRef(0)
  const timersRef = useRef(new Map<number, number>())

  const remove = useCallback((id: number) => {
    const timers = timersRef.current
    const pending = timers.get(id)
    if (pending) {
      window.clearTimeout(pending)
      timers.delete(id)
    }
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, TOAST_EXIT_MS)
  }, [])

  const push = useCallback(
    (variant: ToastVariant, title: string, options?: ToastOptions) => {
      const id = ++idRef.current
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, message: options?.message, leaving: false }])
      const timer = window.setTimeout(() => remove(id), TOAST_DURATION_MS)
      timersRef.current.set(id, timer)
    },
    [remove],
  )

  const api = useMemo<ToastApi>(
    () => ({
      success: (title, options) => push('success', title, options),
      error: (title, options) => push('error', title, options),
      info: (title, options) => push('info', title, options),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="toast-viewport" aria-live="polite" aria-atomic="false">
          {toasts.map((toast) => {
            const Icon = ICONS[toast.variant]
            return (
              <div
                key={toast.id}
                className={`toast toast--${toast.variant} ${toast.leaving ? 'toast--leaving' : ''}`}
                role={toast.variant === 'error' ? 'alert' : 'status'}
              >
                <span className="toast__icon" aria-hidden>
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <div className="toast__body">
                  <p className="toast__title">{toast.title}</p>
                  {toast.message && <p className="toast__message">{toast.message}</p>}
                </div>
                <button
                  type="button"
                  className="toast__close"
                  aria-label="Dismiss notification"
                  onClick={() => remove(toast.id)}
                >
                  <X size={14} strokeWidth={2.2} />
                </button>
                {!toast.leaving && (
                  <span
                    className="toast__progress"
                    style={{ animationDuration: `${TOAST_DURATION_MS}ms` }}
                    aria-hidden
                  />
                )}
              </div>
            )
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

"use client"

import { createContext, useCallback, useContext, useState } from "react"
import { X, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react"
import { cn } from "@/shared/utils"

type ToastVariant = "success" | "error" | "warning" | "info"

interface Toast {
  id: string
  variant: ToastVariant
  message: string
  duration?: number
}

interface ToastContextValue {
  toast: (variant: ToastVariant, message: string, duration?: number) => void
  success: (message: string) => void
  error: (message: string) => void
  warning: (message: string) => void
  info: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within ToastProvider")
  return ctx
}

const iconMap: Record<ToastVariant, typeof CheckCircle> = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const variantStyles: Record<ToastVariant, string> = {
  success: "border-l-4 border-success-600 bg-success-100 dark:bg-success-800/30 text-success-800 dark:text-success-100",
  error: "border-l-4 border-danger-600 bg-danger-100 dark:bg-danger-800/30 text-danger-800 dark:text-danger-100",
  warning: "border-l-4 border-warning-600 bg-warning-100 dark:bg-warning-800/30 text-warning-800 dark:text-warning-100",
  info: "border-l-4 border-brand-600 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200",
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback(
    (variant: ToastVariant, message: string, duration: number = 4000) => {
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev, { id, variant, message, duration }])

      if (variant !== "error") {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }, duration)
      }
    },
    [],
  )

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (variant: ToastVariant, message: string, duration?: number) =>
      addToast(variant, message, duration),
    [addToast],
  )

  const success = useCallback(
    (message: string) => addToast("success", message),
    [addToast],
  )
  const error = useCallback(
    (message: string) => addToast("error", message, 0),
    [addToast],
  )
  const warning = useCallback(
    (message: string) => addToast("warning", message),
    [addToast],
  )
  const info = useCallback(
    (message: string) => addToast("info", message),
    [addToast],
  )

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info }}>
      {children}
      <div
        className="fixed right-4 top-4 z-[100] flex flex-col gap-2 md:right-6 md:top-6"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map((t) => {
          const Icon = iconMap[t.variant]
          return (
            <div
              key={t.id}
              role={t.variant === "error" ? "alert" : "status"}
              className={cn(
                "flex items-start gap-3 rounded-md px-4 py-3 shadow-md animate-slide-up max-w-sm",
                variantStyles[t.variant],
              )}
            >
              <Icon className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <p className="flex-1 text-sm font-medium">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="flex-shrink-0 rounded-sm p-0.5 hover:opacity-70"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

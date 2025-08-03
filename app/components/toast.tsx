"use client"

import { useState } from "react"
import { X, Check, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Toast {
  id: string
  message: string
  type: "success" | "error" | "info"
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (message: string, type?: "success" | "error" | "info") => void
  removeToast: (id: string) => void
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Math.random().toString(36).substring(7)
    const toast = { id, message, type }

    setToasts((prev) => [...prev, toast])

    // Auto remove after 3 seconds
    setTimeout(() => {
      removeToast(id)
    }, 3000)
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  return { toasts, addToast, removeToast }
}

interface ToastContainerProps {
  toasts: Toast[]
  removeToast: (id: string) => void
}

export function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out
            ${toast.type === "success" ? "bg-green-500 text-white" : ""}
            ${toast.type === "error" ? "bg-red-500 text-white" : ""}
            ${toast.type === "info" ? "bg-blue-500 text-white" : ""}
            animate-in slide-in-from-right-5 fade-in-0
          `}
        >
          {toast.type === "success" && <Check className="w-5 h-5" />}
          {toast.type === "info" && <ShoppingBag className="w-5 h-5" />}

          <span className="text-sm font-medium flex-1">{toast.message}</span>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeToast(toast.id)}
            className="w-6 h-6 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ))}
    </div>
  )
}

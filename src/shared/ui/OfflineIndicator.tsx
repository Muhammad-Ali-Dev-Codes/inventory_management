"use client"

import { useOnlineStatus } from "@/shared/hooks/useOnlineStatus"
import { Wifi, WifiOff } from "lucide-react"

export function OfflineIndicator() {
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-100 border border-amber-300 px-4 py-2 text-sm text-amber-800 shadow-lg dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-200">
      <WifiOff className="h-4 w-4" />
      <span>You are offline. Changes will sync when connected.</span>
    </div>
  )
}

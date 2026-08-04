"use client"

import { useState, useEffect, useCallback } from "react"
import { getConnectivity } from "@/shared/offline/connectivity"

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof window === "undefined") return true
    return navigator.onLine
  })

  useEffect(() => {
    const connectivity = getConnectivity()
    const unsubscribe = connectivity.subscribe((online) => {
      setIsOnline(online)
    })
    return unsubscribe
  }, [])

  return isOnline
}

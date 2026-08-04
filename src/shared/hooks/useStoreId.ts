"use client"

import { useAuth } from "@/features/auth"

export function useStoreId(): string | null {
  const { user } = useAuth()
  return user?.storeId ?? null
}

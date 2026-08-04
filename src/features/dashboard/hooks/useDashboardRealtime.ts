"use client"

import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
import { dashboardKeys } from "../constants"

const REALTIME_TABLES = [
  "products",
  "categories",
  "suppliers",
  "inventory",
  "inventory_transactions",
] as const

/**
 * Subscribes to Postgres changes on the tables the dashboard reads from and
 * invalidates the dashboard cache so the UI refreshes automatically.
 * Requires migration 014 (tables added to supabase_realtime publication);
 * without it, events simply never fire and the 30s staleTime still applies.
 */
export function useDashboardRealtime() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const supabase = createBrowserSupabase()
    const channel = supabase.channel("dashboard-realtime")

    for (const table of REALTIME_TABLES) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => {
          queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
        },
      )
    }

    channel.subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [queryClient])
}

"use client"

import { useQuery } from "@tanstack/react-query"
import { dashboardService } from "../services/dashboard-service"
import { dashboardKeys } from "../constants"
import type { DashboardFilters } from "../types"

export function useDashboard(storeId: string, filters: DashboardFilters) {
  return useQuery({
    queryKey: dashboardKeys.summary(filters),
    queryFn: () => dashboardService.getSummary(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

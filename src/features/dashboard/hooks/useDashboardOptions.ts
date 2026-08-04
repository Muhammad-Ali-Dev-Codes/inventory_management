"use client"

import { useQuery } from "@tanstack/react-query"
import { dashboardService } from "../services/dashboard-service"
import { dashboardKeys } from "../constants"

export function useDashboardOptions(storeId: string) {
  return useQuery({
    queryKey: dashboardKeys.options(),
    queryFn: () => dashboardService.getProductOptions(storeId),
    enabled: !!storeId,
    staleTime: 5 * 60_000,
  })
}

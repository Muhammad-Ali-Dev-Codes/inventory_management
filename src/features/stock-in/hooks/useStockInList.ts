"use client"

import { useQuery } from "@tanstack/react-query"
import { stockInService } from "../services/stock-in-service"
import { stockInKeys } from "../constants"
import type { StockInFilters } from "../types"

export function useStockInList(storeId: string, filters: StockInFilters) {
  return useQuery({
    queryKey: stockInKeys.list(filters),
    queryFn: () => stockInService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

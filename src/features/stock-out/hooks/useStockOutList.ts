"use client"

import { useQuery } from "@tanstack/react-query"
import { stockOutService } from "../services/stock-out-service"
import { stockOutKeys } from "../constants"
import type { StockOutFilters } from "../types"

export function useStockOutList(storeId: string, filters: StockOutFilters) {
  return useQuery({
    queryKey: stockOutKeys.list(filters),
    queryFn: () => stockOutService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

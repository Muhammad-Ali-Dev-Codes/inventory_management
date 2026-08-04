"use client"

import { useQuery } from "@tanstack/react-query"
import { stockOutService } from "../services/stock-out-service"
import { stockOutKeys } from "../constants"

export function useStockOutDetail(storeId: string, id: string) {
  return useQuery({
    queryKey: stockOutKeys.detail(id),
    queryFn: () => stockOutService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

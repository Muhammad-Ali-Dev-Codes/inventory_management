"use client"

import { useQuery } from "@tanstack/react-query"
import { stockInService } from "../services/stock-in-service"
import { stockInKeys } from "../constants"

export function useStockInDetail(storeId: string, id: string) {
  return useQuery({
    queryKey: stockInKeys.detail(id),
    queryFn: () => stockInService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

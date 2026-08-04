"use client"

import { useQuery } from "@tanstack/react-query"
import { transactionsService } from "../services/transactions-service"
import { transactionsKeys } from "../constants"

export function useTransaction(storeId: string, id: string) {
  return useQuery({
    queryKey: transactionsKeys.detail(id),
    queryFn: () => transactionsService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

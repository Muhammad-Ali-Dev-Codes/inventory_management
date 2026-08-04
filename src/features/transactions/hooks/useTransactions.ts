"use client"

import { useQuery } from "@tanstack/react-query"
import { transactionsService } from "../services/transactions-service"
import { transactionsKeys } from "../constants"
import type { TransactionFilters } from "../types"

export function useTransactions(storeId: string, filters: TransactionFilters) {
  return useQuery({
    queryKey: transactionsKeys.list(filters),
    queryFn: () => transactionsService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

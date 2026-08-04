"use client"

import { useQuery } from "@tanstack/react-query"
import { supplierService } from "../services/supplier-service"
import { supplierKeys } from "../constants"

export function useSupplier(storeId: string, id: string) {
  return useQuery({
    queryKey: supplierKeys.detail(id),
    queryFn: () => supplierService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

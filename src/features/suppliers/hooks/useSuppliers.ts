"use client"

import { useQuery } from "@tanstack/react-query"
import { supplierService } from "../services/supplier-service"
import { supplierKeys } from "../constants"
import type { SupplierFilters } from "../types"

export function useSuppliers(
  storeId: string,
  filters: SupplierFilters,
) {
  return useQuery({
    queryKey: supplierKeys.list(filters),
    queryFn: () => supplierService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

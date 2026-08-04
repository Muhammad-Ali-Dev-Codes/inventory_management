"use client"

import { useQuery } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"
import type { ProductFilters } from "../types"

export function useProducts(storeId: string, filters: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

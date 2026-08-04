"use client"

import { useQuery } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"

export function useProduct(storeId: string, id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

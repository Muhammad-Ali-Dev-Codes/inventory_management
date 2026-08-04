"use client"

import { useQuery } from "@tanstack/react-query"
import { inventoryService } from "../services/inventory-service"
import { inventoryKeys } from "../constants"

export function useInventoryItem(storeId: string, productId: string) {
  return useQuery({
    queryKey: inventoryKeys.detail(productId),
    queryFn: () => inventoryService.getById(storeId, productId),
    enabled: !!storeId && !!productId,
    staleTime: 30_000,
  })
}

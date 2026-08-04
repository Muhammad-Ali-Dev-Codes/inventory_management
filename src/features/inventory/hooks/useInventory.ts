"use client"

import { useQuery } from "@tanstack/react-query"
import { inventoryService } from "../services/inventory-service"
import { inventoryKeys } from "../constants"
import type { InventoryFilters } from "../types"

export function useInventory(storeId: string, filters: InventoryFilters) {
  return useQuery({
    queryKey: inventoryKeys.list(filters),
    queryFn: () => inventoryService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

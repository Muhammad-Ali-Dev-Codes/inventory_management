"use client"

import { useQuery } from "@tanstack/react-query"
import { categoryService } from "../services/category-service"
import { categoryKeys } from "../constants"
import type { CategoryFilters } from "../types"

export function useCategories(
  storeId: string,
  filters: CategoryFilters,
) {
  return useQuery({
    queryKey: categoryKeys.list(filters),
    queryFn: () => categoryService.list(storeId, filters),
    enabled: !!storeId,
    staleTime: 30_000,
  })
}

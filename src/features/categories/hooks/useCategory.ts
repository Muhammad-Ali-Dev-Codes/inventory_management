"use client"

import { useQuery } from "@tanstack/react-query"
import { categoryService } from "../services/category-service"
import { categoryKeys } from "../constants"

export function useCategory(storeId: string, id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryService.getById(storeId, id),
    enabled: !!storeId && !!id,
    staleTime: 30_000,
  })
}

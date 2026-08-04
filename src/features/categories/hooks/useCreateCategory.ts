"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { categoryService } from "../services/category-service"
import { categoryKeys } from "../constants"
import type { CreateCategoryInput } from "../types"

export function useCreateCategory(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateCategoryInput) =>
      categoryService.create(storeId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: categoryKeys.details() })
    },
  })
}

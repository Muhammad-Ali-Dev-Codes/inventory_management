"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { categoryService } from "../services/category-service"
import { categoryKeys } from "../constants"
import type { UpdateCategoryInput } from "../types"

export function useUpdateCategory(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateCategoryInput
    }) => categoryService.update(storeId, id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: categoryKeys.details() })
    },
  })
}

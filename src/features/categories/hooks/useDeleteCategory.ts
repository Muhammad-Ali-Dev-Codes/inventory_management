"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { categoryService } from "../services/category-service"
import { categoryKeys } from "../constants"

interface UseDeleteCategoryCallbacks {
  onError?: (warning: string) => void
  onSuccess?: () => void
}

export function useDeleteCategory(
  storeId: string,
  callbacks?: UseDeleteCategoryCallbacks,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => categoryService.delete(storeId, id),
    onSuccess: (result) => {
      if (result.blocked) {
        callbacks?.onError?.(result.warning ?? "Cannot delete this category.")
        return
      }
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() })
      queryClient.invalidateQueries({ queryKey: categoryKeys.details() })
      callbacks?.onSuccess?.()
    },
  })
}

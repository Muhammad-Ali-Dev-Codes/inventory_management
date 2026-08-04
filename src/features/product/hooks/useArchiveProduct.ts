"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"

export function useArchiveProduct(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => productService.archive(storeId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.details() })
    },
  })
}

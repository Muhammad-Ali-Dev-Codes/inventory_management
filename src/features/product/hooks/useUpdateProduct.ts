"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"
import type { UpdateProductInput } from "../types"

export function useUpdateProduct(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateProductInput
    }) => productService.update(storeId, id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.details() })
    },
  })
}

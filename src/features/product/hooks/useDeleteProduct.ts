"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"

interface UseDeleteProductCallbacks {
  onError?: (warning: string) => void
  onSuccess?: () => void
}

export function useDeleteProduct(
  storeId: string,
  callbacks?: UseDeleteProductCallbacks,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => productService.delete(storeId, id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: productKeys.lists() })

      const previous = queryClient.getQueriesData({
        queryKey: productKeys.lists(),
      })

      queryClient.setQueriesData<{ data: { id: string }[]; count: number }>(
        { queryKey: productKeys.lists() },
        (old) => {
          if (!old) return old
          return {
            ...old,
            data: old.data.filter((item) => item.id !== id),
            count: old.count - 1,
          }
        },
      )

      return { previous, id }
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
    onSuccess: (result) => {
      if (result.blocked) {
        callbacks?.onError?.(result.warning ?? "Cannot delete this product.")
        return
      }
      callbacks?.onSuccess?.()
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.details() })
    },
  })
}

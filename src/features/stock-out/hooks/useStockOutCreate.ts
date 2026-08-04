"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { stockOutService } from "../services/stock-out-service"
import { stockOutKeys } from "../constants"
import { inventoryKeys } from "@/features/inventory/constants"

export function useStockOutCreate(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Parameters<typeof stockOutService.create>[1]) =>
      stockOutService.create(storeId, input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: stockOutKeys.lists() })

      const previous = queryClient.getQueriesData({
        queryKey: stockOutKeys.lists(),
      })

      queryClient.setQueriesData<{ data: Record<string, unknown>[] }>(
        { queryKey: stockOutKeys.lists() },
        (old) => {
          if (!old) return old
          const optimistic = {
            id: crypto.randomUUID(),
            type: "STOCK_OUT",
            product_id: input.product_id,
            quantity: input.quantity,
            selling_price: input.selling_price,
            created_at: new Date().toISOString(),
          }
          return { ...old, data: [optimistic, ...old.data] }
        },
      )

      return { previous }
    },
    onError: (_err, _input, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: stockOutKeys.lists() })
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
    },
  })
}

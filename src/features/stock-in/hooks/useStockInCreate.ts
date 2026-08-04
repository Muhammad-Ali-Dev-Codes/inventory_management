"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { stockInService } from "../services/stock-in-service"
import { stockInKeys } from "../constants"
import { inventoryKeys } from "@/features/inventory/constants"

export function useStockInCreate(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Parameters<typeof stockInService.create>[1]) =>
      stockInService.create(storeId, input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: stockInKeys.lists() })

      const previous = queryClient.getQueriesData({
        queryKey: stockInKeys.lists(),
      })

      queryClient.setQueriesData<{ data: Record<string, unknown>[] }>(
        { queryKey: stockInKeys.lists() },
        (old) => {
          if (!old) return old
          const optimistic = {
            id: crypto.randomUUID(),
            type: "STOCK_IN",
            product_id: input.product_id,
            quantity: input.quantity,
            unit_cost: input.unit_cost,
            transaction_date: input.transaction_date,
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
      queryClient.invalidateQueries({ queryKey: stockInKeys.lists() })
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
    },
  })
}

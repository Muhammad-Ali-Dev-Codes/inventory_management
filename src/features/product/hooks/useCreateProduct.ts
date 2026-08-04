"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { productService } from "../services/product-service"
import { productKeys } from "../constants"
import type { CreateProductInput, ProductWithRelations } from "../types"

export function useCreateProduct(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateProductInput) =>
      productService.create(storeId, input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: productKeys.lists() })

      const previous = queryClient.getQueriesData({
        queryKey: productKeys.lists(),
      })

      queryClient.setQueriesData<{ data: ProductWithRelations[]; count: number }>(
        { queryKey: productKeys.lists() },
        (old) => {
          if (!old) return old
          const optimistic: ProductWithRelations = {
            id: crypto.randomUUID(),
            store_id: storeId,
            name: input.name,
            sku: input.sku,
            barcode: input.barcode ?? null,
            qr_code: input.qr_code ?? null,
            supplier_id: input.supplier_id,
            category_id: input.category_id,
            purchase_price: input.purchase_price,
            selling_price: input.selling_price,
            unit: input.unit,
            min_stock: input.min_stock ?? 0,
            description: input.description ?? null,
            image_url: input.image_url ?? null,
            status: "active",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
          return { ...old, data: [optimistic, ...old.data], count: old.count + 1 }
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
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.details() })
    },
  })
}

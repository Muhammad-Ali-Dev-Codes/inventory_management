"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supplierService } from "../services/supplier-service"
import { supplierKeys } from "../constants"
import type { UpdateSupplierInput } from "../types"

export function useUpdateSupplier(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateSupplierInput
    }) => supplierService.update(storeId, id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() })
      queryClient.invalidateQueries({ queryKey: supplierKeys.details() })
    },
  })
}

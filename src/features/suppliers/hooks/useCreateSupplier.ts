"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supplierService } from "../services/supplier-service"
import { supplierKeys } from "../constants"
import type { CreateSupplierInput } from "../types"

export function useCreateSupplier(storeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateSupplierInput) =>
      supplierService.create(storeId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() })
      queryClient.invalidateQueries({ queryKey: supplierKeys.details() })
    },
  })
}

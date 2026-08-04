"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { supplierService } from "../services/supplier-service"
import { supplierKeys } from "../constants"

interface UseDeleteSupplierCallbacks {
  onSuccess?: (result: { success: boolean; blocked: boolean; warning?: string }) => void
}

export function useDeleteSupplier(
  storeId: string,
  callbacks?: UseDeleteSupplierCallbacks,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => supplierService.delete(storeId, id),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() })
      queryClient.invalidateQueries({ queryKey: supplierKeys.details() })
      callbacks?.onSuccess?.(result)
    },
  })
}

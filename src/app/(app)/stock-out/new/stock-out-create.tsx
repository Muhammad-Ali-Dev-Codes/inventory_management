"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { useStockOutCreate } from "@/features/stock-out/hooks/useStockOutCreate"
import { StockOutForm } from "@/features/stock-out/components/StockOutForm"
import { stockOutService } from "@/features/stock-out/services/stock-out-service"
import { useToast } from "@/shared/ui/Toast"
import { useQuery } from "@tanstack/react-query"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
import { productKeys } from "@/features/product/constants"
import { stockOutKeys } from "@/features/stock-out/constants"
import type { CreateStockOutFormData } from "@/features/stock-out/schemas"

function useProductOptions(storeId: string) {
  return useQuery({
    queryKey: productKeys.options(storeId),
    queryFn: async () => {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("products")
        .select("id, name, sku")
        .eq("store_id", storeId)
        .eq("status", "active")
        .order("name")
      if (error) throw error
      return (data ?? []).map((p) => ({
        label: `${p.name} (${p.sku})`,
        value: p.id,
      }))
    },
    enabled: !!storeId,
  })
}

export function StockOutCreateClient() {
  const router = useRouter()
  const storeId = useStoreId()
  const { success } = useToast()
  const [errorMsg, setErrorMsg] = useState("")
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const createMutation = useStockOutCreate(storeId ?? "")
  const { data: productOptions = [] } = useProductOptions(storeId ?? "")

  const { data: availableStock = null } = useQuery({
    queryKey: stockOutKeys.available(selectedProductId ?? ""),
    queryFn: () =>
      selectedProductId
        ? stockOutService.getAvailableStock(selectedProductId)
        : Promise.resolve(null),
    enabled: !!selectedProductId,
    staleTime: 10_000,
  })

  const handleSubmit = async (formData: CreateStockOutFormData) => {
    setErrorMsg("")
    try {
      await createMutation.mutateAsync({
        product_id: formData.product_id,
        quantity: formData.quantity,
        selling_price: formData.selling_price,
        reference: formData.reference || undefined,
        customer_name: formData.customer_name || undefined,
        notes: formData.notes || undefined,
        sold_by: formData.sold_by || undefined,
      })
      success("Sale recorded")
      router.push("/stock-out")
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to record sale"
      setErrorMsg(msg)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Record Sale
      </h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3"
          >
            {errorMsg}
          </div>
        )}
        <StockOutForm
          productOptions={productOptions}
          isSubmitting={createMutation.isPending}
          availableStock={availableStock}
          onSubmit={handleSubmit}
          onCancel={() => router.push("/stock-out")}
          onProductChange={setSelectedProductId}
        />
      </div>
    </div>
  )
}

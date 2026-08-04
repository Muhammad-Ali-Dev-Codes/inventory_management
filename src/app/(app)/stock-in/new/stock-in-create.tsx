"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { useStockInCreate } from "@/features/stock-in/hooks/useStockInCreate"
import { StockInForm } from "@/features/stock-in/components/StockInForm"
import { useToast } from "@/shared/ui/Toast"
import { useQuery } from "@tanstack/react-query"
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
import { productKeys } from "@/features/product/constants"
import { supplierKeys } from "@/features/suppliers/constants"
import type { CreateStockInFormData } from "@/features/stock-in/schemas"
import { reportError } from "@/shared/lib/error-logger"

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

function useSupplierOptions(storeId: string) {
  return useQuery({
    queryKey: supplierKeys.options(storeId),
    queryFn: async () => {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase
        .from("suppliers")
        .select("id, name")
        .eq("store_id", storeId)
        .eq("status", "active")
        .order("name")
      if (error) throw error
      return (data ?? []).map((s) => ({ label: s.name, value: s.id }))
    },
    enabled: !!storeId,
  })
}

export function StockInCreateClient() {
  const router = useRouter()
  const storeId = useStoreId()
  const { success } = useToast()
  const [errorMsg, setErrorMsg] = useState("")
  const createMutation = useStockInCreate(storeId ?? "")
  const { data: productOptions = [] } = useProductOptions(storeId ?? "")
  const { data: supplierOptions = [] } = useSupplierOptions(storeId ?? "")

  const handleSubmit = async (formData: CreateStockInFormData) => {
    setErrorMsg("")
    try {
      await createMutation.mutateAsync({
        product_id: formData.product_id,
        supplier_id: formData.supplier_id,
        quantity: formData.quantity,
        unit_cost: formData.unit_cost,
        reference: formData.reference || undefined,
        invoice_number: formData.invoice_number || undefined,
        notes: formData.notes || undefined,
        received_by: formData.received_by || undefined,
        transaction_date: formData.transaction_date || undefined,
      })
      success("Stock in recorded")
      router.push("/stock-in")
    } catch (err: unknown) {
      reportError(err, "error", { context: "stock-in-create" })
      const msg =
        err instanceof Error
          ? err.message
          : err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to record stock in"
      setErrorMsg(msg)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Record Stock In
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
        <StockInForm
          productOptions={productOptions}
          supplierOptions={supplierOptions}
          isSubmitting={createMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() => router.push("/stock-in")}
        />
      </div>
    </div>
  )
}

"use client"

import { useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { useCreateSupplier } from "@/features/suppliers/hooks/useCreateSupplier"
import { SupplierForm } from "@/features/suppliers/components/SupplierForm"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { useToast } from "@/shared/ui/Toast"
import type { CreateSupplierFormData } from "@/features/suppliers/schemas"

export default function NewSupplierPage() {
  const router = useRouter()
  const storeId = useStoreId()
  const createMutation = useCreateSupplier(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateSupplierFormData) => {
    if (!storeId) return

    try {
      await createMutation.mutateAsync(data)
      success("Supplier created successfully")
      router.push("/suppliers")
    } catch (err) {
      error((err as Error)?.message ?? "Failed to create supplier")
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader
          title="Add Supplier"
          action={
            <button
              type="button"
              onClick={() => router.push("/suppliers")}
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Cancel
            </button>
          }
        />
        <CardBody>
          <SupplierForm
            isSubmitting={createMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/suppliers")}
          />
        </CardBody>
      </Card>
    </div>
  )
}

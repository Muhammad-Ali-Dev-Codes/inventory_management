"use client"

import { useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks"
import { useCreateProduct } from "@/features/product/hooks/useCreateProduct"
import { ProductForm } from "@/features/product/components/ProductForm"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { useToast } from "@/shared/ui/Toast"
import type { CreateProductFormData } from "@/features/product/schemas"

export default function NewProductPage() {
  const router = useRouter()
  const storeId = useStoreId()
  const createMutation = useCreateProduct(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateProductFormData) => {
    if (!storeId) return

    try {
      await createMutation.mutateAsync(data)
      success("Product created successfully")
      router.push("/products")
    } catch (err) {
      error((err as Error)?.message ?? "Failed to create product")
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader title="Add Product" />
        <CardBody>
          <ProductForm
            isSubmitting={createMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/products")}
          />
        </CardBody>
      </Card>
    </div>
  )
}

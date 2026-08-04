"use client"

import { useParams, useRouter } from "next/navigation"
import { useStoreId } from "@/shared/hooks"
import { useProduct } from "@/features/product/hooks/useProduct"
import { useUpdateProduct } from "@/features/product/hooks/useUpdateProduct"
import { ProductForm } from "@/features/product/components/ProductForm"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useToast } from "@/shared/ui/Toast"
import type { CreateProductFormData } from "@/features/product/schemas"

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = useStoreId()
  const id = params.id as string
  const { data: product, isLoading, isError, error: queryError } = useProduct(
    storeId ?? "",
    id,
  )
  const updateMutation = useUpdateProduct(storeId ?? "")
  const { success, error } = useToast()

  const handleSubmit = async (data: CreateProductFormData) => {
    if (!storeId) return

    try {
      await updateMutation.mutateAsync({ id, input: data })
      success("Product updated successfully")
      router.push(`/products/${id}`)
    } catch (err) {
      error((err as Error)?.message ?? "Failed to update product")
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  if (isError || !product) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <p className="text-sm text-red-600">
              {isError
                ? (queryError as Error)?.message
                : "Product not found"}
            </p>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader title={`Edit ${product.name}`} />
        <CardBody>
          <ProductForm
            defaultValues={{
              id: product.id,
              name: product.name,
              sku: product.sku,
              barcode: product.barcode ?? "",
              qr_code: product.qr_code ?? "",
              supplier_id: product.supplier_id,
              category_id: product.category_id,
              purchase_price: product.purchase_price,
              selling_price: product.selling_price,
              unit: product.unit as CreateProductFormData["unit"],
              min_stock: product.min_stock,
              description: product.description ?? "",
              image_url: product.image_url ?? "",
            }}
            isSubmitting={updateMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => router.push(`/products/${id}`)}
          />
        </CardBody>
      </Card>
    </div>
  )
}

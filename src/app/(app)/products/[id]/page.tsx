"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Edit } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useProduct } from "@/features/product/hooks/useProduct"
import { ProductDetails } from "@/features/product/components/ProductDetails"
import { Card, CardBody } from "@/shared/ui/Card"
import { Skeleton } from "@/shared/ui/Skeleton"
import { Button } from "@/shared/ui/Button"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = useStoreId()
  const id = params.id as string
  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useProduct(storeId ?? "", id)

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardBody>
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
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
                ? (error as Error)?.message
                : "Product not found"}
            </p>
          </CardBody>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Edit className="h-4 w-4" />}
          onClick={() => router.push(`/products/${product.id}/edit`)}
        >
          Edit
        </Button>
      </div>
      <ProductDetails product={product} />
    </div>
  )
}

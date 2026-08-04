"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useInventoryItem } from "@/features/inventory/hooks/useInventoryItem"
import { InventoryStatusBadge } from "@/features/inventory/components/InventoryStatusBadge"
import { Card, CardHeader, CardBody } from "@/shared/ui/Card"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useTransactions } from "@/features/transactions/hooks/useTransactions"
import { ActivityTimeline } from "@/features/transactions/components/ActivityTimeline"

export default function InventoryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = useStoreId()
  const productId = params.id as string
  const { data: item, isLoading, isError, error } = useInventoryItem(
    storeId ?? "",
    productId,
  )

  const { data: activity } = useTransactions(storeId ?? "", {
    product_id: productId,
    sortBy: "created_at",
    sortOrder: "desc",
    page: 1,
    pageSize: 10,
  })

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <Skeleton className="h-8 w-48 mb-6" />
        <Card>
          <CardBody>
            <div className="space-y-4">
              <Skeleton className="h-6 w-64" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-48" />
            </div>
          </CardBody>
        </Card>
      </div>
    )
  }

  if (isError || !item) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-600">
            {(error as Error)?.message ?? "Failed to load inventory details."}
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-3 text-sm text-red-700 underline hover:no-underline"
          >
            Go back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Link
          href="/inventory"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Inventory
        </Link>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{item.product_name}</h1>
          <p className="text-sm text-gray-500 mt-1">SKU: {item.product_sku}</p>
        </div>
        <InventoryStatusBadge status={item.inventory_status} />
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Stock Summary" />
          <CardBody>
            <dl className="space-y-4">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Current Quantity</dt>
                <dd className="text-sm font-medium text-gray-900">{item.quantity} {item.product_unit}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Reserved Quantity</dt>
                <dd className="text-sm font-medium text-gray-900">{item.reserved_quantity}</dd>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-4">
                <dt className="text-sm font-semibold text-gray-700">Available Quantity</dt>
                <dd className="text-sm font-semibold text-gray-900">{item.available_quantity} {item.product_unit}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Minimum Stock</dt>
                <dd className="text-sm font-medium text-gray-900">{item.product_min_stock} {item.product_unit}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Inventory Status</dt>
                <dd><InventoryStatusBadge status={item.inventory_status} /></dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Product Information" />
          <CardBody>
            <dl className="space-y-4">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Category</dt>
                <dd className="text-sm font-medium text-gray-900">{item.category_name ?? "\u2014"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Supplier</dt>
                <dd className="text-sm font-medium text-gray-900">{item.supplier_name ?? "\u2014"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Unit</dt>
                <dd className="text-sm font-medium text-gray-900">{item.product_unit}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Product Status</dt>
                <dd className="text-sm font-medium text-gray-900">{item.product_status === "active" ? "Active" : "Archived"}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Activity" />
        <CardBody>
          {activity?.data && activity.data.length > 0 ? (
            <ActivityTimeline items={activity.data} />
          ) : (
            <div className="flex flex-col items-center justify-center py-8">
              <p className="text-sm text-gray-500">No stock movements yet.</p>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

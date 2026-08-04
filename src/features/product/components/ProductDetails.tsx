"use client"

import { ProductStatusBadge } from "./ProductStatusBadge"
import { ProductLabel } from "./labels"
import { InventoryStatusBadge } from "@/features/inventory/components/InventoryStatusBadge"
import { useInventoryItem } from "@/features/inventory/hooks/useInventoryItem"
import { useTransactions } from "@/features/transactions/hooks/useTransactions"
import { ActivityTimeline } from "@/features/transactions/components/ActivityTimeline"
import { Skeleton } from "@/shared/ui/Skeleton"
import { useStoreId } from "@/shared/hooks"
import type { ProductWithRelations } from "../types"

interface ProductDetailsProps {
  product: ProductWithRelations
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const margin = product.selling_price - product.purchase_price
  const marginPercent =
    product.purchase_price > 0
      ? ((margin / product.purchase_price) * 100).toFixed(1)
      : null

  const storeId = useStoreId()
  const { data: inventory, isLoading: inventoryLoading } = useInventoryItem(
    storeId ?? "",
    product.id,
  )
  const { data: activity, isLoading: activityLoading } = useTransactions(
    storeId ?? "",
    {
      product_id: product.id,
      sortBy: "created_at",
      sortOrder: "desc",
      page: 1,
      pageSize: 10,
    },
  )

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-gray-900">
              {product.name}
            </h3>
            <ProductStatusBadge status={product.status} />
          </div>
        </div>
        <div className="px-6 py-5">
          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
              <dt className="text-gray-500">SKU</dt>
              <dd className="text-gray-900 font-medium mt-0.5 font-mono">
                {product.sku}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Barcode</dt>
              <dd className="text-gray-900 font-medium mt-0.5 font-mono">
                {product.barcode ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">QR Code</dt>
              <dd className="text-gray-900 font-medium mt-0.5 font-mono">
                {product.qr_code ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Category</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {product.category_name ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Supplier</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {product.supplier_name ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Unit</dt>
              <dd className="text-gray-900 font-medium mt-0.5">{product.unit}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Minimum Stock</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {product.min_stock}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Description</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {product.description ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Created</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {formatDate(product.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Updated</dt>
              <dd className="text-gray-900 font-medium mt-0.5">
                {formatDate(product.updated_at)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">Pricing</h3>
        </div>
        <div className="px-6 py-5">
          <dl className="grid sm:grid-cols-3 gap-8 text-sm">
            <div>
              <dt className="text-gray-500">Purchase Price</dt>
              <dd className="text-gray-900 font-semibold mt-0.5">
                {formatPrice(product.purchase_price)}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Selling Price</dt>
              <dd className="text-gray-900 font-semibold mt-0.5">
                {formatPrice(product.selling_price)}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Margin</dt>
              <dd className="text-gray-900 font-semibold mt-0.5">
                {formatPrice(margin)}
                {marginPercent && (
                  <span className="text-gray-500 font-normal ml-1">
                    ({marginPercent}%)
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">
            Stock Summary
          </h3>
        </div>
        <div className="px-6 py-5">
          {inventoryLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-40" />
            </div>
          ) : inventory ? (
            <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <dt className="text-gray-500">Current Quantity</dt>
                <dd className="text-gray-900 font-medium mt-0.5">
                  {inventory.quantity} {inventory.product_unit}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Reserved Quantity</dt>
                <dd className="text-gray-900 font-medium mt-0.5">
                  {inventory.reserved_quantity}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Available Quantity</dt>
                <dd className="text-gray-900 font-semibold mt-0.5">
                  {inventory.available_quantity} {inventory.product_unit}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Status</dt>
                <dd className="mt-0.5">
                  <InventoryStatusBadge status={inventory.inventory_status} />
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-400">
              This product has no stock records yet.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">
            Recent Activity
          </h3>
        </div>
        <div className="px-6 py-5">
          {activityLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-2/3" />
            </div>
          ) : activity?.data && activity.data.length > 0 ? (
            <ActivityTimeline items={activity.data} />
          ) : (
            <p className="text-sm text-gray-400">No stock movements yet.</p>
          )}
        </div>
      </div>

      <ProductLabel product={product} />
    </div>
  )
}

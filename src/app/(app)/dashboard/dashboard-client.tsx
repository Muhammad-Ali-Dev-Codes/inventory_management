"use client"

import { Suspense, useState, useMemo, useDeferredValue } from "react"
import dynamic from "next/dynamic"
import { useStoreId } from "@/shared/hooks"
import { Skeleton } from "@/shared/ui/Skeleton"
import { ErrorState } from "@/shared/ui/ErrorState"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import {
  useDashboard,
  useDashboardOptions,
  useDashboardRealtime,
} from "@/features/dashboard"
import { OverviewCards } from "@/features/dashboard/components/OverviewCards"
import { InventorySummary } from "@/features/dashboard/components/InventorySummary"
import { RecentActivity } from "@/features/dashboard/components/RecentActivity"
import { LowStockWidget } from "@/features/dashboard/components/LowStockWidget"
import { QuickActions } from "@/features/dashboard/components/QuickActions"
import { DashboardFilters } from "@/features/dashboard/components/DashboardFilters"
import { DEFAULT_FILTERS } from "@/features/dashboard/constants"
import type { DashboardFilters as Filters } from "@/features/dashboard/types"

const ChartsSection = dynamic(
  () =>
    import("@/features/dashboard/components/ChartsSection").then(
      (m) => m.ChartsSection,
    ),
  { ssr: false },
)

export function DashboardClient() {
  const storeId = useStoreId()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const deferredSearch = useDeferredValue(filters.search ?? "")

  useDashboardRealtime()

  const queryFilters = useMemo<Filters>(
    () => ({
      search: deferredSearch,
      date_from: filters.date_from,
      date_to: filters.date_to,
      category_id: filters.category_id,
      supplier_id: filters.supplier_id,
      product_id: filters.product_id,
      status: filters.status,
    }),
    [
      deferredSearch,
      filters.date_from,
      filters.date_to,
      filters.category_id,
      filters.supplier_id,
      filters.product_id,
      filters.status,
    ],
  )

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useDashboard(storeId ?? "", queryFilters)

  const { data: categoriesData } = useCategories(storeId ?? "", {
    page: 1,
    pageSize: 1000,
    status: "active",
  })
  const { data: suppliersData } = useSuppliers(storeId ?? "", {
    page: 1,
    pageSize: 1000,
    status: "active",
    search: "",
  })
  const { data: productsData } = useDashboardOptions(storeId ?? "")

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.data ?? []).map((c) => ({
      label: c.name,
      value: c.id,
    })),
  ]
  const supplierOptions = [
    { label: "All Suppliers", value: "" },
    ...(suppliersData?.data ?? []).map((s) => ({
      label: s.name,
      value: s.id,
    })),
  ]
  const productOptions = [
    { label: "All Products", value: "" },
    ...(productsData ?? []).map((p) => ({
      label: p.name ? `${p.name} (${p.sku})` : p.sku,
      value: p.id,
    })),
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time overview of your store.
          </p>
        </div>
      </div>

      <QuickActions />

      <DashboardFilters
        filters={filters}
        categoryOptions={categoryOptions}
        supplierOptions={supplierOptions}
        productOptions={productOptions}
        onFiltersChange={setFilters}
      />

      {isLoading ? (
        <div className="flex flex-col gap-6" aria-busy="true">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isError ? (
        <ErrorState
          description={(error as Error)?.message ?? "Failed to load dashboard."}
          onRetry={() => refetch()}
        />
      ) : data ? (
        <>
          <OverviewCards kpis={data.kpis} />
          <InventorySummary summary={data.inventory} />
          <LowStockWidget
            low_stock={data.low_stock}
            out_of_stock={data.out_of_stock}
          />
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <ChartsSection charts={data.charts} />
          </Suspense>
          <RecentActivity activity={data.activity} />
        </>
      ) : null}
    </div>
  )
}

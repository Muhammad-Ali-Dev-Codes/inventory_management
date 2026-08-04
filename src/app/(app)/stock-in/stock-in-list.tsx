"use client"

import { useState, useMemo, useDeferredValue } from "react"
import Link from "next/link"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { useStockInList } from "@/features/stock-in/hooks/useStockInList"
import { StockInTable } from "@/features/stock-in/components/StockInTable"
import { StockInFilters } from "@/features/stock-in/components/StockInFilters"
import { StockInEmptyState } from "@/features/stock-in/components/StockInEmptyState"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { Pagination } from "@/shared/ui/Pagination"
import { Button } from "@/shared/ui/Button"
import { ErrorState } from "@/shared/ui/ErrorState"
import { Skeleton } from "@/shared/ui/Skeleton"
import { DEFAULT_FILTERS } from "@/features/stock-in/constants"
import type { StockInFilters as Filters } from "@/features/stock-in/types"

export function StockInListClient() {
  const storeId = useStoreId()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const deferredSearch = useDeferredValue(filters.search ?? "")

  const queryFilters = useMemo<Filters>(() => ({
    search: deferredSearch,
    supplier_id: filters.supplier_id,
    date_from: filters.date_from,
    date_to: filters.date_to,
    page: filters.page,
    pageSize: filters.pageSize,
  }), [
    deferredSearch,
    filters.supplier_id,
    filters.date_from,
    filters.date_to,
    filters.page,
    filters.pageSize,
  ])

  const { data, isLoading, isError, error, refetch } = useStockInList(storeId ?? "", queryFilters)

  const { data: suppliersData } = useSuppliers(storeId ?? "", {
    page: 1,
    pageSize: 1000,
    status: "active",
    search: "",
  })

  const supplierOptions: { label: string; value: string }[] =
    suppliersData?.data.map((s) => ({ label: s.name, value: s.id })) ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Stock In</h1>
        <Link href="/stock-in/new">
          <Button>Record Stock In</Button>
        </Link>
      </div>

      <StockInFilters
        filters={filters}
        supplierOptions={supplierOptions}
        onFiltersChange={setFilters}
      />

      {isError ? (
        <ErrorState
          title="Couldn't load stock-in records"
          description={error?.message ?? "Please try again."}
          onRetry={() => refetch()}
        />
      ) : isLoading ? (
        <div className="flex flex-col gap-3" role="status" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : data && data.data.length > 0 ? (
        <>
          <StockInTable data={data.data} />
          <Pagination
            currentPage={data.page}
            totalPages={data.pageCount}
            totalItems={data.count}
            pageSize={data.pageSize}
            onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
          />
        </>
      ) : (
        <StockInEmptyState />
      )}
    </div>
  )
}

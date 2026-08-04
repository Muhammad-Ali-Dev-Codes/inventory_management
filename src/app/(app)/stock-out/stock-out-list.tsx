"use client"

import { useState, useMemo, useDeferredValue } from "react"
import Link from "next/link"
import { useStoreId } from "@/shared/hooks/useStoreId"
import { useStockOutList } from "@/features/stock-out/hooks/useStockOutList"
import { StockOutTable } from "@/features/stock-out/components/StockOutTable"
import { StockOutFilters } from "@/features/stock-out/components/StockOutFilters"
import { StockOutEmptyState } from "@/features/stock-out/components/StockOutEmptyState"
import { Pagination } from "@/shared/ui/Pagination"
import { Button } from "@/shared/ui/Button"
import { ErrorState } from "@/shared/ui/ErrorState"
import { Skeleton } from "@/shared/ui/Skeleton"
import { DEFAULT_FILTERS } from "@/features/stock-out/constants"
import type { StockOutFilters as Filters } from "@/features/stock-out/types"

export function StockOutListClient() {
  const storeId = useStoreId()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const deferredSearch = useDeferredValue(filters.search ?? "")

  const queryFilters = useMemo<Filters>(() => ({
    search: deferredSearch,
    date_from: filters.date_from,
    date_to: filters.date_to,
    page: filters.page,
    pageSize: filters.pageSize,
  }), [
    deferredSearch,
    filters.date_from,
    filters.date_to,
    filters.page,
    filters.pageSize,
  ])

  const { data, isLoading, isError, error, refetch } = useStockOutList(storeId ?? "", queryFilters)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Stock Out (Sales)</h1>
        <Link href="/stock-out/new">
          <Button>Record Sale</Button>
        </Link>
      </div>

      <StockOutFilters
        filters={filters}
        onFiltersChange={setFilters}
      />

      {isError ? (
        <ErrorState
          title="Couldn't load sales records"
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
          <StockOutTable data={data.data} />
          <Pagination
            currentPage={data.page}
            totalPages={data.pageCount}
            totalItems={data.count}
            pageSize={data.pageSize}
            onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
          />
        </>
      ) : (
        <StockOutEmptyState />
      )}
    </div>
  )
}

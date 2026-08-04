"use client"

import { useState, useMemo, useDeferredValue } from "react"
import Link from "next/link"
import { useStoreId } from "@/shared/hooks"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { useTransactions } from "@/features/transactions"
import { TransactionsTable } from "@/features/transactions/components/TransactionsTable"
import { TransactionsFilters } from "@/features/transactions/components/TransactionsFilters"
import { TransactionsEmptyState } from "@/features/transactions/components/TransactionsEmptyState"
import { ActivityTimeline } from "@/features/transactions/components/ActivityTimeline"
import { Pagination } from "@/shared/ui/Pagination"
import { Button } from "@/shared/ui/Button"
import { Skeleton } from "@/shared/ui/Skeleton"
import { ErrorState } from "@/shared/ui/ErrorState"
import { DEFAULT_FILTERS } from "@/features/transactions/constants"
import type { TransactionFilters as Filters } from "@/features/transactions/types"

export function TransactionsListClient() {
  const storeId = useStoreId()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const deferredSearch = useDeferredValue(filters.search ?? "")

  const queryFilters = useMemo<Filters>(
    () => ({
      ...filters,
      search: deferredSearch,
    }),
    [
      filters,
      deferredSearch,
    ],
  )

  const { data, isLoading, isError, error, refetch } = useTransactions(
    storeId ?? "",
    queryFilters,
  )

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

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.data ?? []).map((c) => ({ label: c.name, value: c.id })),
  ]
  const supplierOptions = [
    { label: "All Suppliers", value: "" },
    ...(suppliersData?.data ?? []).map((s) => ({ label: s.name, value: s.id })),
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Transaction History</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Every inventory movement — searchable and permanent.
          </p>
        </div>
        <Link href="/stock-in/new">
          <Button>New Stock In</Button>
        </Link>
      </div>

      <TransactionsFilters
        filters={filters}
        categoryOptions={categoryOptions}
        supplierOptions={supplierOptions}
        onFiltersChange={setFilters}
      />

      {isLoading ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : isError ? (
        <ErrorState
          description={(error as Error)?.message ?? "Failed to load transactions."}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <TransactionsTable data={data.data} />
              <Pagination
                currentPage={data.page}
                totalPages={data.pageCount}
                totalItems={data.count}
                pageSize={data.pageSize}
                onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
              />
            </div>
            <ActivityTimeline items={data.data.slice(0, 10)} />
          </div>
        </>
      ) : data ? (
        <TransactionsEmptyState />
      ) : null}
    </div>
  )
}

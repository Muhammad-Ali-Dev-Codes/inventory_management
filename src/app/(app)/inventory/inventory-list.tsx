"use client"

import { useState, useDeferredValue, useMemo } from "react"
import { Search } from "lucide-react"
import { useStoreId } from "@/shared/hooks"
import { useInventory } from "@/features/inventory/hooks/useInventory"
import { useCategories } from "@/features/categories/hooks/useCategories"
import { useSuppliers } from "@/features/suppliers/hooks/useSuppliers"
import { InventoryTable } from "@/features/inventory/components/InventoryTable"
import { InventoryEmptyState } from "@/features/inventory/components/InventoryEmptyState"
import {
  PAGE_SIZE,
  INVENTORY_STATUS_OPTIONS,
  SORT_OPTIONS,
} from "@/features/inventory/constants"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { Skeleton } from "@/shared/ui/Skeleton"

export function InventoryList() {
  const storeId = useStoreId()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [supplierFilter, setSupplierFilter] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [sortOrder, setSortOrder] = useState("asc")
  const [page, setPage] = useState(1)
  const deferredSearch = useDeferredValue(search)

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

  const filters = useMemo(() => ({
    search: deferredSearch,
    status: statusFilter as "in_stock" | "low_stock" | "out_of_stock" | "archived" | "all",
    category_id: categoryFilter || undefined,
    supplier_id: supplierFilter || undefined,
    sort_by: sortBy as "name" | "quantity" | "updated_at",
    sort_order: sortOrder as "asc" | "desc",
    page,
    pageSize: PAGE_SIZE,
  }), [deferredSearch, statusFilter, categoryFilter, supplierFilter, sortBy, sortOrder, page])

  const { data, isLoading, isError, error, refetch } = useInventory(
    storeId ?? "",
    filters,
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500 mt-1">
            Current stock levels for all products.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 mb-6">
        <div className="w-full sm:w-56">
          <Input
            placeholder="Search products..."
            aria-label="Search products"
            leftIcon={<Search className="h-4 w-4 text-gray-400" />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <div className="w-full sm:w-40">
          <Select
            label="Status"
            options={INVENTORY_STATUS_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          />
        </div>
        <div className="w-full sm:w-40">
          <Select
            label="Category"
            options={categoryOptions}
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
          />
        </div>
        <div className="w-full sm:w-40">
          <Select
            label="Supplier"
            options={supplierOptions}
            value={supplierFilter}
            onChange={(e) => { setSupplierFilter(e.target.value); setPage(1) }}
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            label="Sort"
            options={SORT_OPTIONS.flatMap((o) => [
              { label: `${o.label} (A-Z)`, value: `${o.value}-asc` },
              { label: `${o.label} (Z-A)`, value: `${o.value}-desc` },
            ])}
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split("-")
              setSortBy(field)
              setSortOrder(order as "asc" | "desc")
              setPage(1)
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-600">
            {(error as Error)?.message ?? "Failed to load inventory."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 text-sm text-red-700 underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      ) : data && data.data.length > 0 ? (
        <InventoryTable
          items={data.data}
          total={data.count}
          page={data.page}
          pageSize={data.pageSize}
          pageCount={data.pageCount}
          onPageChange={setPage}
        />
      ) : (
        <InventoryEmptyState isFiltered={search.length > 0 || statusFilter !== "all" || !!categoryFilter || !!supplierFilter} />
      )}
    </div>
  )
}

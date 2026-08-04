"use client"

import { Search } from "lucide-react"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { SORT_OPTIONS } from "../constants"
import { TRANSACTION_TYPES, TRANSACTION_STATUSES } from "../types"
import type { TransactionFilters, TransactionSortBy, TransactionSortOrder } from "../types"

interface TransactionsFiltersProps {
  filters: TransactionFilters
  categoryOptions: { label: string; value: string }[]
  supplierOptions: { label: string; value: string }[]
  onFiltersChange: (filters: TransactionFilters) => void
}

const TYPE_LABELS: Record<string, string> = {
  STOCK_IN: "Stock In",
  STOCK_OUT: "Stock Out",
  ADJUSTMENT: "Adjustment",
  TRANSFER: "Transfer",
  RETURN: "Return",
  DAMAGE: "Damage",
}

export function TransactionsFilters({
  filters,
  categoryOptions,
  supplierOptions,
  onFiltersChange,
}: TransactionsFiltersProps) {
  const patch = (partial: Partial<TransactionFilters>) =>
    onFiltersChange({ ...filters, ...partial, page: 1 })

  const sortValue: `${TransactionSortBy}:${TransactionSortOrder}` =
    `${filters.sortBy}:${filters.sortOrder}`

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          leftIcon={<Search className="h-4 w-4" />}
          placeholder="Reference, product, category…"
          value={filters.search ?? ""}
          onChange={(e) => patch({ search: e.target.value })}
        />
        <Select
          label="Category"
          options={categoryOptions}
          value={filters.category_id ?? ""}
          onChange={(e) => patch({ category_id: e.target.value })}
        />
        <Select
          label="Supplier"
          options={supplierOptions}
          value={filters.supplier_id ?? ""}
          onChange={(e) => patch({ supplier_id: e.target.value })}
        />
        <Select
          label="Type"
          options={[
            { label: "All Types", value: "" },
            ...TRANSACTION_TYPES.map((t) => ({ label: TYPE_LABELS[t], value: t })),
          ]}
          value={filters.type ?? ""}
          onChange={(e) => patch({ type: e.target.value as TransactionFilters["type"] })}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Status"
          options={[
            { label: "All Statuses", value: "" },
            ...TRANSACTION_STATUSES.map((s) => ({
              label: s.charAt(0).toUpperCase() + s.slice(1),
              value: s,
            })),
          ]}
          value={filters.status ?? ""}
          onChange={(e) => patch({ status: e.target.value as TransactionFilters["status"] })}
        />
        <Input
          label="From"
          type="date"
          value={filters.date_from ? filters.date_from.slice(0, 10) : ""}
          onChange={(e) => patch({ date_from: e.target.value ? `${e.target.value}T00:00:00.000Z` : "" })}
        />
        <Input
          label="To"
          type="date"
          value={filters.date_to ? filters.date_to.slice(0, 10) : ""}
          onChange={(e) => patch({ date_to: e.target.value ? `${e.target.value}T23:59:59.999Z` : "" })}
        />
        <Select
          label="Sort"
          options={SORT_OPTIONS}
          value={sortValue}
          onChange={(e) => {
            const [by, order] = e.target.value.split(":")
            patch({
              sortBy: by as TransactionSortBy,
              sortOrder: order as TransactionSortOrder,
            })
          }}
        />
      </div>
    </div>
  )
}

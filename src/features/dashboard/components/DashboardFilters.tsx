"use client"

import { useCallback } from "react"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import { STATUS_OPTIONS } from "../constants"
import type { DashboardFilters } from "../types"

export interface FilterOption {
  value: string
  label: string
}

interface DashboardFiltersProps {
  filters: DashboardFilters
  categoryOptions: FilterOption[]
  supplierOptions: FilterOption[]
  productOptions: FilterOption[]
  onFiltersChange: (filters: DashboardFilters) => void
}

export function DashboardFilters({
  filters,
  categoryOptions,
  supplierOptions,
  productOptions,
  onFiltersChange,
}: DashboardFiltersProps) {
  const update = useCallback(
    (patch: Partial<DashboardFilters>) => {
      onFiltersChange({ ...filters, ...patch })
    },
    [filters, onFiltersChange],
  )

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Input
        label="Search"
        placeholder="Product, SKU..."
        value={filters.search ?? ""}
        onChange={(e) => update({ search: e.target.value })}
        className="w-48"
      />
      <Select
        label="Status"
        options={STATUS_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
        value={filters.status ?? "all"}
        onChange={(e) => update({ status: e.target.value as DashboardFilters["status"] })}
        className="w-36"
      />
      <Select
        label="Category"
        options={categoryOptions}
        value={filters.category_id ?? ""}
        onChange={(e) => update({ category_id: e.target.value || undefined })}
        className="w-44"
      />
      <Select
        label="Supplier"
        options={supplierOptions}
        value={filters.supplier_id ?? ""}
        onChange={(e) => update({ supplier_id: e.target.value || undefined })}
        className="w-44"
      />
      <Select
        label="Product"
        options={productOptions}
        value={filters.product_id ?? ""}
        onChange={(e) => update({ product_id: e.target.value || undefined })}
        className="w-48"
      />
      <Input
        label="From Date"
        type="date"
        value={filters.date_from ?? ""}
        onChange={(e) => update({ date_from: e.target.value || undefined })}
        className="w-40"
      />
      <Input
        label="To Date"
        type="date"
        value={filters.date_to ?? ""}
        onChange={(e) => update({ date_to: e.target.value || undefined })}
        className="w-40"
      />
    </div>
  )
}

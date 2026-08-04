"use client"

import { useCallback } from "react"
import { Input } from "@/shared/ui/Input"
import { Select } from "@/shared/ui/Select"
import type { StockInFilters as Filters } from "../types"

interface StockInFiltersProps {
  filters: Filters
  supplierOptions: { label: string; value: string }[]
  onFiltersChange: (filters: Filters) => void
}

export function StockInFilters({
  filters,
  supplierOptions,
  onFiltersChange,
}: StockInFiltersProps) {
  const update = useCallback(
    (patch: Partial<Filters>) => {
      onFiltersChange({ ...filters, ...patch, page: 1 })
    },
    [filters, onFiltersChange],
  )

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <Input
        label="Search"
        placeholder="Product, SKU, reference..."
        value={filters.search ?? ""}
        onChange={(e) => update({ search: e.target.value })}
        className="w-56"
      />

      <Select
        label="Supplier"
        options={supplierOptions}
        placeholder="All suppliers"
        value={filters.supplier_id ?? ""}
        onChange={(e) =>
          update({ supplier_id: e.target.value || undefined })
        }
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

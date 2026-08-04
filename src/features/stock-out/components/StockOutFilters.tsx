"use client"

import { useCallback } from "react"
import { Input } from "@/shared/ui/Input"
import type { StockOutFilters as Filters } from "../types"

interface StockOutFiltersProps {
  filters: Filters
  onFiltersChange: (filters: Filters) => void
}

export function StockOutFilters({
  filters,
  onFiltersChange,
}: StockOutFiltersProps) {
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
        placeholder="Product, SKU, barcode, reference..."
        value={filters.search ?? ""}
        onChange={(e) => update({ search: e.target.value })}
        className="w-64"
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

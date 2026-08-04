"use client"

import { PackageOpen } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"

interface InventoryEmptyStateProps {
  isFiltered?: boolean
}

export function InventoryEmptyState({ isFiltered }: InventoryEmptyStateProps) {
  return (
    <EmptyState
      icon={PackageOpen}
      title={isFiltered ? "No matching products" : "No inventory yet"}
      description={
        isFiltered
          ? "Try adjusting your search or filters."
          : "Products will appear here once they are created."
      }
    />
  )
}

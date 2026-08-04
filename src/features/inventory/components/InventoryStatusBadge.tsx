"use client"

import { Badge } from "@/shared/ui/Badge"
import type { InventoryStatus } from "../types"

const badgeMap: Record<InventoryStatus, { label: string; variant: "success" | "warning" | "danger" | "neutral" }> = {
  in_stock: { label: "In Stock", variant: "success" },
  low_stock: { label: "Low Stock", variant: "warning" },
  out_of_stock: { label: "Out of Stock", variant: "danger" },
  archived: { label: "Archived", variant: "neutral" },
}

export function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  const cfg = badgeMap[status] ?? { label: status, variant: "neutral" as const }
  return <Badge variant={cfg.variant} size="sm">{cfg.label}</Badge>
}

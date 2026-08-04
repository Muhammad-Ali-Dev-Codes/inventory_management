import { Badge } from "@/shared/ui/Badge"
import type { TransactionType } from "../types"

const TYPE_STYLES: Record<TransactionType, { variant: "success" | "warning" | "danger" | "info" | "neutral"; label: string }> = {
  STOCK_IN: { variant: "success", label: "Stock In" },
  STOCK_OUT: { variant: "danger", label: "Stock Out" },
  ADJUSTMENT: { variant: "warning", label: "Adjustment" },
  TRANSFER: { variant: "info", label: "Transfer" },
  RETURN: { variant: "warning", label: "Return" },
  DAMAGE: { variant: "neutral", label: "Damage" },
}

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  const config = TYPE_STYLES[type] ?? { variant: "neutral" as const, label: type }
  return (
    <Badge variant={config.variant} size="sm">
      {config.label}
    </Badge>
  )
}

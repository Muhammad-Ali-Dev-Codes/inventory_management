import { Badge } from "@/shared/ui/Badge"
import type { TransactionStatus } from "../types"

const STATUS_STYLES: Record<TransactionStatus, { variant: "success" | "warning" | "danger" | "info" | "neutral"; label: string }> = {
  completed: { variant: "success", label: "Completed" },
  pending: { variant: "warning", label: "Pending" },
  cancelled: { variant: "danger", label: "Cancelled" },
  void: { variant: "neutral", label: "Void" },
}

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const config = STATUS_STYLES[status] ?? { variant: "neutral" as const, label: status }
  return (
    <Badge variant={config.variant} size="sm">
      {config.label}
    </Badge>
  )
}

import { Card, CardBody, CardHeader } from "@/shared/ui/Card"
import { formatCurrency, formatNumber } from "../utils/format"
import type { InventorySummary as Summary } from "../types"

interface InventorySummaryProps {
  summary: Summary
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: "success" | "danger"
}) {
  const color =
    accent === "success"
      ? "text-success-600"
      : accent === "danger"
        ? "text-danger-600"
        : "text-gray-900"
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50/50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export function InventorySummary({ summary }: InventorySummaryProps) {
  return (
    <Card>
      <CardHeader title="Inventory Summary" />
      <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Total Quantity"
          value={formatNumber(summary.total_quantity)}
        />
        <Stat
          label="Purchase Value"
          value={formatCurrency(summary.total_purchase_value)}
        />
        <Stat
          label="Estimated Selling Value"
          value={formatCurrency(summary.total_selling_value)}
        />
        <Stat
          label="Profit Potential"
          value={formatCurrency(summary.profit_potential)}
          accent={summary.profit_potential >= 0 ? "success" : "danger"}
        />
      </CardBody>
    </Card>
  )
}

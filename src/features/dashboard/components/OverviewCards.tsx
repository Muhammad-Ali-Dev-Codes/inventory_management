import {
  Package,
  Tags,
  Truck,
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
  TriangleAlert,
  PackageX,
} from "lucide-react"
import { KpiCard } from "@/shared/ui/KpiCard"
import { formatNumber } from "../utils/format"
import type { KpiData } from "../types"

interface OverviewCardsProps {
  kpis: KpiData
}

export function OverviewCards({ kpis }: OverviewCardsProps) {
  const cards = [
    {
      label: "Total Products",
      value: formatNumber(kpis.total_products),
      icon: Package,
      iconColor: "text-brand-600",
      iconBgColor: "bg-brand-50"
    },
    {
      label: "Total Categories",
      value: formatNumber(kpis.total_categories),
      icon: Tags,
      iconColor: "text-blue-600",
      iconBgColor: "bg-blue-50"
    },
    {
      label: "Total Suppliers",
      value: formatNumber(kpis.total_suppliers),
      icon: Truck,
      iconColor: "text-violet-600",
      iconBgColor: "bg-violet-50"
    },
    {
      label: "Current Inventory Quantity",
      value: formatNumber(kpis.current_inventory_qty),
      icon: Boxes,
      iconColor: "text-teal-600",
      iconBgColor: "bg-teal-50"
    },
    {
      label: "Stock In Today",
      value: formatNumber(kpis.stock_in_today),
      icon: ArrowDownToLine,
      iconColor: "text-success-600",
      iconBgColor: "bg-success-50"
    },
    {
      label: "Stock Out Today",
      value: formatNumber(kpis.stock_out_today),
      icon: ArrowUpFromLine,
      iconColor: "text-danger-600",
      iconBgColor: "bg-danger-50"
    },
    {
      label: "Low Stock Products",
      value: formatNumber(kpis.low_stock_count),
      icon: TriangleAlert,
      iconColor: "text-warning-600",
      iconBgColor: "bg-warning-50"
    },
    {
      label: "Out of Stock Products",
      value: formatNumber(kpis.out_of_stock_count),
      icon: PackageX,
      iconColor: "text-danger-600",
      iconBgColor: "bg-danger-50"
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  )
}

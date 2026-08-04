import Link from "next/link"
import { Plus, TriangleAlert, PackageX } from "lucide-react"
import { Card, CardBody, CardHeader } from "@/shared/ui/Card"
import { Badge } from "@/shared/ui/Badge"
import { Button } from "@/shared/ui/Button"
import { EmptyState } from "@/shared/ui/EmptyState"
import { formatNumber } from "../utils/format"
import type { LowStockItem } from "../types"

interface LowStockWidgetProps {
  low_stock: LowStockItem[]
  out_of_stock: LowStockItem[]
}

function StockRow({ item }: { item: LowStockItem }) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-gray-50 px-4 py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
        <p className="truncate text-xs text-gray-500">
          {item.sku} · min {formatNumber(item.min_stock)} {item.unit ?? ""}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Badge variant={item.quantity <= 0 ? "danger" : "warning"}>
          {formatNumber(item.quantity)} left
        </Badge>
        <Link href="/stock-in/new">
          <Button variant="secondary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
            Receive
          </Button>
        </Link>
      </div>
    </li>
  )
}

export function LowStockWidget({ low_stock, out_of_stock }: LowStockWidgetProps) {
  const total = low_stock.length + out_of_stock.length

  return (
    <Card>
      <CardHeader
        title="Stock Alerts"
        action={<Badge variant={out_of_stock.length ? "danger" : "warning"}>{total}</Badge>}
      />
      <CardBody className="p-0">
        {total === 0 ? (
          <EmptyState
            icon={TriangleAlert}
            title="All stocked up"
            description="No products are low on stock or out of stock."
          />
        ) : (
          <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 px-4 pt-3 pb-1">
                <PackageX className="h-4 w-4 text-danger-600" />
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Out of Stock ({out_of_stock.length})
                </span>
              </div>
              {out_of_stock.length > 0 ? (
                <ul>
                  {out_of_stock.map((item) => (
                    <StockRow key={item.product_id} item={item} />
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-4 text-sm text-gray-500">
                  No products out of stock.
                </p>
              )}
            </div>
            <div className="border-t border-gray-100 md:border-l md:border-t-0">
              <div className="flex items-center gap-2 px-4 pt-3 pb-1">
                <TriangleAlert className="h-4 w-4 text-warning-600" />
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Low Stock ({low_stock.length})
                </span>
              </div>
              {low_stock.length > 0 ? (
                <ul>
                  {low_stock.map((item) => (
                    <StockRow key={item.product_id} item={item} />
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-4 text-sm text-gray-500">
                  No products below threshold.
                </p>
              )}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

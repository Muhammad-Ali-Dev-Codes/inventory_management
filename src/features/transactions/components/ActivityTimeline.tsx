"use client"

import Link from "next/link"
import { format } from "date-fns"
import { ArrowDownToLine, ArrowUpFromLine, ArrowRightLeft, RotateCcw, AlertTriangle, PenLine } from "lucide-react"
import { cn } from "@/shared/utils"
import type { TransactionWithRelations, TransactionType } from "../types"

const TYPE_ICONS: Record<TransactionType, { icon: React.ElementType; color: string }> = {
  STOCK_IN: { icon: ArrowDownToLine, color: "bg-success-50 text-success-600 dark:bg-success-900/30 dark:text-success-400" },
  STOCK_OUT: { icon: ArrowUpFromLine, color: "bg-danger-50 text-danger-600 dark:bg-danger-900/30 dark:text-danger-400" },
  ADJUSTMENT: { icon: PenLine, color: "bg-warning-50 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400" },
  TRANSFER: { icon: ArrowRightLeft, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
  RETURN: { icon: RotateCcw, color: "bg-warning-50 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400" },
  DAMAGE: { icon: AlertTriangle, color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
}

interface ActivityTimelineProps {
  items: TransactionWithRelations[]
}

export function ActivityTimeline({ items }: ActivityTimelineProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">
        Activity Timeline
      </h2>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400 dark:text-gray-500">
          No activity yet.
        </p>
      ) : (
        <ol className="relative space-y-6 border-l border-gray-200 pl-6 dark:border-gray-700">
          {items.map((item) => {
            const config = TYPE_ICONS[item.type]
            const Icon = config.icon
            const isIn = item.type === "STOCK_IN"
            const isOut = item.type === "STOCK_OUT"
            return (
              <li key={item.id} className="relative">
                <span
                  className={cn(
                    "absolute -left-10 flex h-8 w-8 items-center justify-center rounded-full",
                    config.color,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <Link href={`/transactions/${item.id}`} className="group block">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {item.product_name}
                    </span>
                    {isIn && (
                      <span className="text-sm font-semibold text-success-600 dark:text-success-400">
                        +{item.quantity}
                      </span>
                    )}
                    {isOut && (
                      <span className="text-sm font-semibold text-danger-600 dark:text-danger-400">
                        -{item.quantity}
                      </span>
                    )}
                    {!isIn && !isOut && (
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {item.quantity} units
                      </span>
                    )}
                    <span className="font-mono text-xs text-gray-400 dark:text-gray-500">
                      {item.reference}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {format(new Date(item.created_at), "MMM d, yyyy h:mm a")}
                    {item.category_name ? ` · ${item.category_name}` : ""}
                  </p>
                </Link>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

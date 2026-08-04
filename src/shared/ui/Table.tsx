"use client"

import { ArrowUpDown } from "lucide-react"
import { cn } from "@/shared/utils"
import { SkeletonText } from "./Skeleton"
import { EmptyState } from "./EmptyState"
import { ErrorState } from "./ErrorState"
import type { LucideIcon } from "lucide-react"

export interface Column<T> {
  key: string
  label: string
  sortable?: boolean
  align?: "left" | "center" | "right"
  render: (item: T) => React.ReactNode
}

export interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onSort?: (key: string) => void
  sortKey?: string
  sortDirection?: "asc" | "desc"
  emptyIcon?: LucideIcon
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
  className?: string
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  isLoading,
  error,
  onRetry,
  onSort,
  sortKey,
  sortDirection,
  emptyIcon,
  emptyTitle = "No data found",
  emptyDescription,
  emptyAction,
  className,
}: TableProps<T>) {
  if (error) {
    return <ErrorState onRetry={onRetry} description={error} />
  }

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800", className)}>
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300",
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center",
                )}
                aria-sort={
                  col.key === sortKey
                    ? sortDirection === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {col.sortable && onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className="inline-flex items-center gap-1 hover:text-gray-900 dark:hover:text-gray-100"
                  >
                    {col.label}
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skeleton-${i}`}>
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <SkeletonText className="h-4 w-3/4" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-3">
                <EmptyState
                  icon={emptyIcon}
                  title={emptyTitle}
                  description={emptyDescription}
                  action={emptyAction}
                />
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={keyExtractor(item)} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                    )}
                  >
                    {col.render(item)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
